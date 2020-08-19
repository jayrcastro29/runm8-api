const pool = require('../config/db');
const responseMsg = require('../helper/response')
const eventRegService = require('./eventRegService')

exports.createSprint = async (sprint) => {
  delete sprint.error;
  try {
    await pool.query('INSERT INTO sprint SET ?', sprint)
    return responseMsg().SPRINT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.joinEvent = async (eventParam) => {
  delete eventParam.error;

  const eventCategory = await eventRegService.getEventAndCategory(eventParam.event_id, eventParam.category_id);
  if(eventCategory.error) return eventCategory;

  const regData = await eventRegService.getUserRegistration(eventParam.event_id, eventParam.user_id)
  if(regData.error || regData.status === 409) return regData;

  const joinRes = await eventRegService.createEventRegistration(eventParam);
  if(joinRes.error) return joinRes;

  return responseMsg().JOIN_EVENT_SUCCESSFUL
}
