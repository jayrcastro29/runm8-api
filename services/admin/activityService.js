const pool = require('../../config/db')
const responseMsg = require('../../helper/response')
const activityService = require('../../services/activityService')
const activityController = require('../../controller/activity')
const helperService = require('../../services/helperService')

exports.getAllSubmission = async (filters, limit, offset) => {
  let query = '';
  let filter = filters.user != null ? `WHERE (p.first_name LIKE '%${filters.user}%'
        OR p.last_name LIKE '%${filters.user}%' OR u.bib_number = '${filters.user}')` : ''
  if(filters.status){
    filter += filter ? ` AND s.status = '${filters.status}'` : `WHERE s.status = '${filters.status}'`
  }

  query = `SELECT u.bib_number, p.first_name, p.last_name, p.avatar_url,
            s.id, s.user_id, s.distance, s.pacing, s.duration,
            s.image_url, s.status, s.remark, s.run_date, s.created_at, s.updated_at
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
