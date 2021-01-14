const pool = require('../../config/db')
const responseMsg = require('../../helper/response')
const activityService = require('../../services/activityService')
const activityController = require('../../controller/activity')
const helperService = require('../../services/helperService')

exports.getAllSubmission = async (filters, limit, offset) => {
  let query = '';
  filter = filters.status != null ? `WHERE ss.status = '${filters.status}'` : ''
  query = `SELECT u.bib_number, p.first_name, p.last_name, p.avatar_url,
            ss.id, ss.user_id, ss.distance, ss.pacing, ss.duration,
            ss.image_url, ss.status, ss.created_at, ss.updated_at
          FROM sprint_submission ss
          LEFT JOIN user u ON u.id = ss.user_id
          LEFT JOIN person p ON p.user_id = ss.user_id
          ${filter} ORDER BY created_at ASC
          LIMIT ? OFFSET ?; 

          SELECT COUNT(*) as total FROM sprint_submission ${filter};`

  try{
    const data = await pool.query(query, [limit, offset])
    return { data: data[0], status: 200, page_count: data[0].length, total_count: data[1][0].total }
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.approvedRunSub = async (runSubId, sprint) => {
  const raceSprints = await activityController.createRaceSprintsRelation(sprint)
  if(raceSprints.error) return { error: raceSprints.error, status: raceSprints.error.status }

  delete sprint.error;
  const sprintRes = await activityService.createSprint(sprint, raceSprints.data)
  if(sprintRes.error) return { error: sprintRes.error, status: sprintRes.error.status }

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
