const pool = require('../config/db')
const responseMsg = require('../helper/response')
const Person = require('../model/person')
const SprintStats = require('../model/sprint_stats')
const CONSTANTS = require('../helper/constants')
const imageService = require('./imageService')
const helperService = require('./helperService')


exports.getProfile = async (userId) => {
  try {
    const query = `SELECT u.*, p.*, a.*, COALESCE(f.count, 0) as following,
                    COALESCE(fl.count, 0) as followers FROM user u
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN address a ON a.user_id = u.id
                  LEFT JOIN (
                    SELECT COUNT(*) as count, related_id FROM user_relation
                    WHERE type = 'follow' GROUP BY related_id
                  ) f ON f.related_id = u.id
                  LEFT JOIN (
                    SELECT COUNT(*) as count, relating_id FROM user_relation
                    WHERE type = 'follow' GROUP BY relating_id
									) fl ON fl.relating_id = u.id
                  WHERE u.id = ?`
    const data = await pool.query(query, [userId])
    if(data.length == 0) return { error: responseMsg('Profile').NOT_EXIST }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.editProfile = async (person, address, authUserId) => {
  try {
    delete person.error;
    delete address.error;
    let personUpdate, addressUpdate;
    let personFields = Object.assign({}, person)
    delete personFields.updated_at
    let addressFields = Object.assign({}, address)
    delete addressFields.updated_at

    if(Object.keys(personFields).length > 0){
      personUpdate = updatePerson(person, authUserId)
    }
    if(Object.keys(addressFields).length > 0){
      addressUpdate = updateAddress(address, authUserId)
    }
    if(!personUpdate && !addressUpdate) return responseMsg().PROFILE_NOTHING_TO_UPDATE
    return Promise.all([personUpdate, addressUpdate]).then((data) => {
      if((data[0] && data[0].error) || (data[1] && data[1].error)) return { error: responseMsg().PROFILE_UPDATE_ERROR }
      return responseMsg().PROFILE_UPDATE_SUCCESSFUL
    })
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.updateAvatar = async (userId, oldUrl, image) => {
  const imageRes = await imageService.upload(image);
  if(imageRes.error) return imageRes

  const person = new Person({ avatar_url: imageRes.image_url }).validateAvatar()
  if(person.error.length > 0) return { error: person.error, status: 500 }

  const updateRes = await updateAvatar(userId, person);
  if(updateRes.error) return updateRes

  const delSrc = new URL(oldUrl).pathname.slice(1)
  if(delSrc && !CONSTANTS().DEFAULT_AVATAR_KEYS.includes(delSrc)){
    // delete ONLY if not default avatar
    const delImgRes = await imageService.delete(delSrc)
    if(delImgRes.error) return delImgRes
  }

  return responseMsg().AVATAR_UPDATED_SUCCESSFULLY
}

exports.getStats = async (userId) => {
  const currentYear = new Date().getFullYear()
  const fields = ['total_runs as total_count', 'total_distance', 'total_duration', 'average_pacing']
  let summary = await checkSprintStats(userId);
  if(summary.error) return summary;

  return await helperService.getByQuery('sprint_stats', `WHERE user_id = ? AND year = ?`, [userId, currentYear], 'User statistics', fields);
}

//Checks if user has data row for yearly summary, otherwise insert one
const checkSprintStats = async (user_id) => {
  const currentYear = new Date().getFullYear();
  const sprintStat = await helperService.getByQuery('sprint_stats', `WHERE user_id = ? AND year = ?`, [user_id, currentYear])
  if(!sprintStat.error) return {}
  if(sprintStat.error && sprintStat.error.status === 500) return sprintStat
  const sprintSummary = new SprintStats({ user_id })
  delete sprintSummary.error;
  const saveSummary = await helperService.singleInsert('sprint_stats', sprintSummary)
  if(saveSummary.error) return saveSummary;
  return {}
}

exports.getEventBadges = async (userId, limit, offset) => {
  try {
    let filter = `WHERE ub.user_id = ? AND ub.badge_type = 'event'`
    const query = `SELECT ub.id, ub.user_id, ub.reference_id, ub.image_url as src,
                    e.title, r.total_distance, r.pacing, r.total_duration,
                    r.goal, r.completed_at, ub.created_at FROM user_badge ub
                  LEFT JOIN race r ON r.id = ub.race_id
                  LEFT JOIN event e ON e.id = ub.reference_id
                  ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [userId, limit, offset])
    return { status: 200, data, total_count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getVouchers = async (userId, limit, offset) => {
  try {
    const query = `SELECT * FROM voucher WHERE user_id = ?
                  ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [userId, limit, offset])
    return { status: 200, data, count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserProfile = async (authUserId, userId) => {
  try {
    const query = `SET @authUser:= ?, @otherUser = ?;
                  SELECT u.*, p.*, a.*, IF(ur.relating_id IS NOT NULL, 1, 0) as is_following,
                  COALESCE(f.count, 0) as following, COALESCE(fl.count, 0) as followers,
                  IF(bl.related_id IS NOT NULL OR bl.relating_id IS NOT NULL, 1, 0) as blocked FROM user u
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN address a ON a.user_id = u.id
                  LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
                  ) ur ON ur.relating_id = u.id
                  LEFT JOIN (
                    SELECT COUNT(*) as count, related_id FROM user_relation
                    WHERE type = 'follow' GROUP BY related_id
                  ) f ON f.related_id = u.id
                  LEFT JOIN (
                    SELECT COUNT(*) as count, relating_id FROM user_relation
                    WHERE type = 'follow' GROUP BY relating_id
                  ) fl ON fl.relating_id = u.id
                  LEFT JOIN (
                    SELECT relating_id, related_id FROM user_relation
                    WHERE type = 'block' AND ((relating_id = @authUser AND related_id = @otherUser)
                      OR (relating_id = @otherUser AND related_id = @authUser))
                  ) bl ON bl.relating_id = u.id OR bl.related_id = u.id
                  WHERE u.id = @otherUser;`
    const data = await pool.query(query, [authUserId, userId])
    if(data[1].length == 0) return { error: responseMsg('Profile').NOT_EXIST }
    return { status: 200, data: data[1][0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const updatePerson = async (person, userId) => {
  try {
    let query = `UPDATE person SET ? WHERE user_id = ?`
    if(person.gender){
      let { female, male } = CONSTANTS().DEFAULT_AVATARS
      query = `UPDATE person SET ?, avatar_url =
              IF(avatar_url = '${female}' OR avatar_url = '${male}'
                OR avatar_url is NULL OR avatar_url = 'undefined', '${CONSTANTS().DEFAULT_AVATARS[person.gender]}', avatar_url)
              WHERE user_id = ?`
    }
    return await pool.query(query, [person, userId])
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const updateAddress = async (address, userId) => {
  try {
    return await pool.query('UPDATE address SET ? WHERE user_id = ?', [address, userId])
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const updateAvatar = async (userId, person) => {
  try {
    delete person.error
    const query = 'UPDATE person SET ? WHERE user_id = ?'
    return await pool.query(query, [person, userId])
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
