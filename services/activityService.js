const pool = require('../config/db');
const responseMsg = require('../helper/response')
const eventService = require('./eventService')
const EventRegistration = require('../model/event_registration');

exports.createSprint = async (sprint) => {
  delete sprint.error;
  try {
    await pool.query('INSERT INTO sprint SET ?', sprint)
    return responseMsg().SPRINT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.joinEvent = async (user, eventParam) => {
  const regData = await getUserRegistration(eventParam.event_id, user.id)
  if(regData.error) return regData;
  if(regData.length > 0) return responseMsg().EVENT_ALREADY_JOINED

  const event = await eventService.getEventById(eventParam.event_id);
  if(event.error) return event;

  const joinRes = await createEventRegistration(user.id, eventParam);
  if(joinRes.error) return joinRes;

  return responseMsg().JOIN_EVENT_SUCCESSFUL
}

const getUserRegistration = async (eventId, userId) => {
  try{
    return await pool.query('SELECT * FROM event_registration WHERE event_id = ? AND user_id = ?', [eventId, userId])
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createEventRegistration = async (user_id, eventParam) => {
  const regUsers = await eventService.getEventRegUser(eventParam.event_id)
  const regNumber = `${eventParam.event_id.slice(0,8)}-${regUsers.total_count + 1}`
  eventParam.registration_number = regNumber;

  const participate = new EventRegistration({...eventParam, user_id })
  if(participate.error.length > 0) return { error: { status: 422, error: participate.error } }

  delete participate.error;
  try{
    return await pool.query('INSERT INTO event_registration SET ?', participate)
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
