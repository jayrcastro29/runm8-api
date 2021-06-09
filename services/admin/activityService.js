const pool = require('../../config/db')
const responseMsg = require('../../helper/response')
const activityService = require('../../services/activityService')
const activityController = require('../../controller/activity')
const helperService = require('../../services/helperService')
const { setMultipleOrQuery, extractValue } = require('../../helper')

exports.getAllSubmission = async (filters, limit, offset) => {
  let query = '';
  let { status, user, type } = filters;
  let filter = user != null ? `WHERE (p.first_name LIKE '%${user}%'
        OR p.last_name LIKE '%${user}%' OR u.bib_number = '${user}')` : ''
  if(status){
    filter += filter ? ` AND s.status = '${status}'` : `WHERE s.status = '${status}'`
  }
  if(type){
    filter += filter ? ` AND s.activity_type = '${type}'` : `WHERE s.activity_type = '${type}'`
  }

  query = `SELECT u.bib_number, p.first_name, p.last_name, p.avatar_url,
            s.id, s.user_id, s.distance, s.pacing, s.duration,
            s.image_url, s.status, s.activity_type, s.remark, s.run_date, s.created_at, s.updated_at
          FROM sprint_submission s
          LEFT JOIN person p ON p.user_id = s.user_id
          LEFT JOIN user u ON u.id = s.user_id
          ${filter} ORDER BY created_at DESC
          LIMIT ? OFFSET ?; 

          SELECT u.bib_number, p.first_name, p.last_name,
            s.status FROM sprint_submission s
          LEFT JOIN person p ON p.user_id = s.user_id
          LEFT JOIN user u ON u.id = s.user_id
          ${filter};`

  try{
    const data = await pool.query(query, [limit, offset])
    return { data: data[0], status: 200, page_count: data[0].length, total_count: data[1].length }
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.approvedRunSub = async (runSubId, sprint, manualSprint) => {
  const raceSprints = await activityController.createRaceSprintsRelation(sprint)
  if(raceSprints.error) return { error: raceSprints.error, status: raceSprints.error.status }

  const sprintRes = await activityService.createSprint(sprint, raceSprints.data)
  if(sprintRes.error) return { error: sprintRes.error, status: sprintRes.error.status }
  if(sprintRes.status === 409) return sprintRes

  const msREs = await helperService.singleInsert('manual_sprint', manualSprint)
  if(msREs.error) return { error: msREs.error, status: msREs.error.status }

  const updateRes = await this.updateRunSubmission(runSubId, { status: 'approved' })
  if(updateRes.error) return updateRes

  return sprintRes
}

exports.getRunSubmission = async (runSubId, status = 'pending') => {
  try {
    const query = `SELECT * FROM sprint_submission WHERE id = ? AND status = ?;`
    const data = await pool.query(query, [runSubId, status])
    const errRes = responseMsg('Run record').NOT_EXIST
    if(data.length === 0) return { error: errRes.message, status: errRes.status }
    return { data: data[0], status: 200 }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}

exports.updateRunSubmission = async (id, status) => {
  const updateRes = await helperService.updateByField('sprint_submission', status, 'id', id )
  if(updateRes.error) return { error: updateRes.error, status: updateRes.error.status }
  return updateRes
}

// delete sprints and all records associated with it
exports.deleteSprint = async (id) => {
  const updateRaces = await deductSprintFromRace(id);
  if(updateRaces.error) return updateRaces;

  const updateStats = await deductSprintFromStats(id);
  if(updateStats.error) return updateStats;

  const updatePoints = await deductSprintPoints(id);
  if(updatePoints.error) return updatePoints;

  const updateLastDistance = await deductLastDistance(id);
  if(updateLastDistance.error) return updateLastDistance;
  
  const races = await getRacesBySprint(id)
  if(races.error) return races;

  if(races.data.length > 0){
    const delBadges = await deleteBadges(races.data)
    if(delBadges.error) return delBadges;
  }

  const delSprint = await helperService.delete('sprint', id);
  if(delSprint.error) return delSprint;
  
  return responseMsg().SPRINT_RECORD_DELETED
}

const deductSprintFromRace = async (sprintId) => {
  try {
    const query = `UPDATE race r LEFT JOIN race_sprint rs ON rs.race_id = r.id
                  LEFT JOIN sprint s ON s.id = rs.sprint_id
                  LEFT JOIN event_registration er ON r.event_registration_id = er.id
                  LEFT JOIN event_category ec ON er.event_category_id = ec.id
                  SET r.total_distance = (@total_distance:= r.total_distance - s.distance),
                    r.total_duration = (@total_duration:= r.total_duration - s.duration),
                    r.pacing = IF(@total_distance = 0 OR @total_duration = 0, NULL, SEC_TO_TIME((@total_duration / @total_distance)/1000 ) ),
                    r.is_completed = IF(@total_distance >= ec.distance, 1, 0), completed_at = IF(@total_distance >= ec.distance, UTC_TIMESTAMP(), null)
                    WHERE s.id = ?;`
    await pool.query(query, [sprintId])
    return {}
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}

const deductSprintFromStats = async (sprintId) => {
  try {
    const query = `UPDATE sprint_stats ss LEFT JOIN sprint s ON s.user_id = ss.user_id
                  SET total_distance = @distance:= total_distance - s.distance,
                    total_duration = @duration:= total_duration - s.duration,
                    total_runs = total_runs - 1,
                    average_pacing = IF(@duration = 0 OR @distance = 0,
                    NULL, SEC_TO_TIME((@duration / @distance) /1000) )
                  WHERE s.id = ?;`
    await pool.query(query, [sprintId])
    return {}
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}

const deductSprintPoints = async (sprintId) => {
  try {
    const query = `UPDATE user_point up
                  LEFT JOIN sprint s ON s.user_id = up.user_id
                  SET total_accumulated_points = total_accumulated_points - FLOOR(s.distance/10),
                    remaining_points = remaining_points - FLOOR(s.distance/10)
                  WHERE s.id = ?`
    await pool.query(query, [sprintId])
    return {}
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}

const deductLastDistance = async (sprintId) => {
  try {
    const query = `UPDATE running_point rp
                  LEFT JOIN sprint s ON s.user_id = rp.user_id
                  SET rp.last_distance = last_distance - s.distance
                  WHERE s.id = ?`
    await pool.query(query, [sprintId])
    return {}
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}

const getRacesBySprint = async (sprintId) => {
  try {
    const query = `SELECT r.id FROM race r
                  LEFT JOIN race_sprint rs ON rs.race_id = r.id
                  WHERE rs.sprint_id = ? AND r.is_completed = 0;`

    const data = await pool.query(query, [sprintId])
    return { data }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}

// delete badges from uncompleted race
const deleteBadges = async (races) => {
  try {
    let raceIds = extractValue(races, 'id')
    const multiOr = setMultipleOrQuery('race_id', raceIds)
    const query = `DELETE FROM user_badge
                  WHERE ${multiOr}`
    const data = await pool.query(query)
    return data
  } catch (error) {
    return { error: error.sqlMessage, status: 500 } 
  }
}
