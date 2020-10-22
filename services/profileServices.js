const pool = require('../config/db')
const responseMsg = require('../helper/response')
const UserPointPresenter = require('../presenter/user_point')
const Person = require('../model/person')
const CONSTANTS = require('../helper/constants')
const imageService = require('./imageService')

const INIT_AVATARS = {
  female: 'https://res.cloudinary.com/carchie/image/upload/v1600854840/female_x8n2sf.png',
  male: 'https://res.cloudinary.com/carchie/image/upload/v1600854840/male_oawrg5.png'
}

exports.getProfile = async (userId) => {
  try {
    const query = `SELECT u.*, p.*, a.*, COALESCE(f.count, 0) as following,
                    COALESCE(fl.count, 0) as followers FROM user u
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN address a ON a.user_id = u.id
                  LEFT JOIN (
										SELECT COUNT(*) as count, follower_id FROM user_relation GROUP BY follower_id
                  ) f ON f.follower_id = u.id
                  LEFT JOIN (
										SELECT COUNT(*) as count, user_id FROM user_relation GROUP BY user_id
									) fl ON fl.user_id = u.id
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

exports.updateAvatar = async (userId, image) => {
  delete image.error
  const imageRes = await imageService.upload(image);
  if(imageRes.error) return imageRes

  const person = new Person({
    avatar_url: imageRes.image_url
  }).uploadAvatar()
  if(person.error.length > 0) return { error: person.error, status: 500 }

  const updateRes = await updateAvatar(userId, person);
  if(updateRes.error) return updateRes

  return responseMsg().AVATAR_UPDATED_SUCCESSFULLY
}

exports.getStats = async (userId) => {
  try {
    const query = `SELECT COUNT(id) as total_count, ROUND(COALESCE(SUM(distance), 0), 2) as total_distance,
                  ROUND(COALESCE(AVG(pacing), 0), 2) as average_pacing FROM sprint WHERE user_id = ?`
    const data = await pool.query(query, userId)
    if(data.length === 0){
      return { error: responseMsg('Profile statistics').ERROR_NOT_FOUND }
    }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getBadges = async (userId, limit, offset, filters) => {
  try {
    let filter = 'WHERE user_id = ?'
    if(filters.type){
      filter += ` AND badge_type = '${filters.type}'`
    }
    const query = `SELECT id, user_id, reference_id, name, image_url as src, badge_type, created_at, updated_at
                  FROM user_badge ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [userId, limit, offset])
    return { status: 200, data, total_count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getPoints = async (userId) => {
  try {
    const query = `SELECT * FROM user_point WHERE user_id = ?`
    const data = await pool.query(query, userId)
    const upPresenter = new UserPointPresenter(data[0])
    return upPresenter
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
    const query = `SELECT u.*, p.*, a.*, IF(ur.user_id IS NOT NULL, 1, 0) as is_following,
                  COALESCE(f.count, 0) as following, COALESCE(fl.count, 0) as followers FROM user u
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN address a ON a.user_id = u.id
                  LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
                  ) ur ON ur.user_id = u.id
                  LEFT JOIN (
										SELECT COUNT(*) as count, follower_id FROM user_relation GROUP BY follower_id
                  ) f ON f.follower_id = u.id
                  LEFT JOIN (
										SELECT COUNT(*) as count, user_id FROM user_relation GROUP BY user_id
									) fl ON fl.user_id = u.id
                  WHERE u.id = ?`
    const data = await pool.query(query, [authUserId, userId])
    if(data.length == 0) return { error: responseMsg('Profile').NOT_EXIST }
    return { status: 200, data: data[0] }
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
