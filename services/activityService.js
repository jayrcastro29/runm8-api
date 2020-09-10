const pool = require('../config/db');
const responseMsg = require('../helper/response')
const eventRegService = require('./eventRegService')
const helperService = require('./helperService')

exports.createSprint = async (sprint) => {
  delete sprint.error;
  try {
    await pool.query('INSERT INTO sprint SET ?', sprint)
    return responseMsg().SPRINT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.joinEvent = async (eventParam, participant) => {
  delete eventParam.error;
  delete participant.error;

  let { event_id, event_category_id, event_package_id } = eventParam;
  const eventCategory = await eventRegService.getEventCategoryPackage(event_id, event_category_id, event_package_id);
  if(eventCategory.error) return eventCategory;

  const regData = await eventRegService.getUserRegistration(eventParam.event_id, eventParam.user_id)
  if(regData.error || regData.status === 409) return regData;

	const res = await helperService.singleInsert('participant', participant)
  if(res.error) return res;

  const joinRes = await eventRegService.createEventRegistration(eventParam);
  if(joinRes.error) return joinRes;

  return responseMsg().JOIN_EVENT_SUCCESSFUL
}

