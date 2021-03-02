const pool = require('../../config/db');
const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const activityService = require('../activityService');
const sprintService = require('../sprintService');
const firebase = require('../../config/firebase')
const NOTIFICATIONS = require('../../helper/notifications');
const helper = require('../../helper');
const { EVENT_REG_ACTIVATION, EVENT_REG_REJECTED } = NOTIFICATIONS();

exports.createEvent = async (event, relations) => {
  const eventRes = await helperService.singleInsert('event', event);
  if(eventRes.error) return { status: eventRes.error.status, error: eventRes.error };

  const relationRes = await helperService.insert('image_relation', relations)
  if(relationRes.error) return { status: relationRes.error.status, error: relationRes.error };

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.getEvents = async (limit, offset, filters) => {
  let query = '';
  let filter = eventFilter(filters)

  query = `SELECT * FROM event
          ${filter} ORDER BY reg_start_date DESC, start_date DESC,
          created_at DESC LIMIT ? OFFSET ?;

          SELECT COUNT(*) as total FROM event ${filter};`

  try{
    const data = await pool.query(query, [limit, offset])
    return { data: data[0], status: 200, page_count: data[0].length, total_count: data[1][0].total }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.activateUserRegistration = async (regNumber) => {
	const regData = await getUserRegistrationByRegNumber(regNumber.toUpperCase())
  if(regData.error) return regData;
  
  let { user_id, event_id, title, is_registered, id } = regData.data;
	if(is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

  const updateRes = await helperService.updateByField('event_registration', { is_registered: 1 }, 'registration_number', regNumber)
  if(updateRes.error) return updateRes;

  const logRes = await activityService.createJoinEventLog(user_id, { id: event_id, title }, );
  if(logRes.error) return logRes;

  const updateRace = await sprintService.onJoinUpdateRace(user_id, event_id, id);
  if(updateRace.error) return updateRace;

  await sendEventRegNotif(regData.data);

  return responseMsg().REGISTRATION_ACTIVATED_SUCCESSFULLY
}

exports.getEventById = async (eventId) => {
  try{
    const data = await pool.query('SELECT * FROM event WHERE id = ?', [eventId])
    if(data.length === 0){
      return { error: responseMsg('Event').ERROR_NOT_FOUND }
    }
    return { status: 200, data: data[0] }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.rejectParticipantProof = async (regNumber) => {
  const regData = await getUserRegistrationByRegNumber(regNumber.toUpperCase())
  if(regData.error) return regData;

  let { id, is_registered } = regData.data;
	if(is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

  const updateRes = await helperService.updateByField('payment_proof', { is_rejected: 1 }, 'event_registration_id', id)
  if(updateRes.error) return updateRes;

  await sendEventRegNotif(regData.data, false);

  return responseMsg().PAYMENT_PROOF_REJECTED
}

const sendEventRegNotif = async (regData, isApproved = 1) => {
  let { event_id, registration_number, id, user_id, title } = regData;

  const userDevice = await getUserAndDevice(user_id)
  if(userDevice.error) return {}
  let { first_name } = userDevice.data[0]
  let tokens = helper.extractValue(userDevice.data, 'token');

  let data = {
    notification_type: isApproved ? 'event_reg_activated' : 'event_reg_rejected',
    event_id,
    registration_number,
    event_registration_id: id
  }

  const notification = isApproved ? EVENT_REG_ACTIVATION(first_name, title) : EVENT_REG_REJECTED(title)
  return await firebase.multiDevice({ tokens, notification, data })
}

const getUserAndDevice = async (userId) => {
  try {
    const query = `SELECT p.first_name, ud.* FROM user_device ud
                  LEFT JOIN person p ON p.user_id = ud.user_id
                  WHERE ud.user_id = ?`;
    const data = await pool.query(query, [userId])
    return { data, status: 200 }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}

const getUserRegistrationByRegNumber = async (regId) => {
	try{
    const query = `SELECT er.*, e.title FROM event_registration er
                  LEFT JOIN event e ON er.event_id = e.id
                  WHERE er.registration_number = ?
                  `
		const data = await pool.query(query, [regId])
		if(data.length === 0){
			return { error: responseMsg('User event registration').NOT_EXIST }
		}
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const eventFilter = (filters) => {
  let { status, active } = filters;
  let filter = '';
  switch (status) {
    case 'ongoing':
      filter += 'WHERE UTC_TIMESTAMP() >= reg_start_date AND UTC_TIMESTAMP() < end_date'
      break;
    case 'upcoming':
      filter += 'WHERE UTC_TIMESTAMP() <= reg_start_date AND UTC_TIMESTAMP() < start_date'
      break;
    case 'completed':
      filter += 'WHERE UTC_TIMESTAMP() > end_date'
      break;
    default:
      break;
  }

  if(active !== undefined && active != null && active !== ''){
    filter += filter === '' ? `WHERE active = ${active}` : ` AND active = ${active}`
  }

  return filter;
}
