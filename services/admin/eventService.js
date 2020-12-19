const pool = require('../../config/db');
const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const activityService = require('../activityService');

exports.createEvent = async (event, relations) => {
  const eventRes = await helperService.singleInsert('event', event);
  if(eventRes.error) return { status: eventRes.error.status, error: eventRes.error };

  const relationRes = await helperService.insert('image_relation', relations)
  if(relationRes.error) return { status: relationRes.error.status, error: relationRes.error };

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.activateUserRegistration = async (regNumber) => {
	const regData = await getUserRegistrationByRegNumber(regNumber.toUpperCase())
  if(regData.error) return regData;
  
  let { user_id, event_id, title, is_registered } = regData.data;
	if(is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

  const updateRes = await helperService.updateByField('event_registration', { is_registered: 1 }, 'registration_number', regNumber)
  if(updateRes.error) return updateRes;

  const logRes = await activityService.createJoinEventLog(user_id, { id: event_id, title }, );
  if(logRes.error) return logRes;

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

  return responseMsg().PAYMENT_PROOF_REJECTED
}

const deleteEventOnError = async (id, error) => {
  const eventRes = await helperService.delete('event', id )
  if(eventRes.error) return eventRes;
  const imageRes = await helperService.deleteByQuery('image', `WHERE secondary_ref_id = ? AND (type = 'event' OR type = 'reward')`, [id] )
  if(imageRes.error) return imageRes;
  return error
}

const createEvent = async (event, packages) => {
  try {
    event.has_free_package = packages.find((package) => package.package_fee == 0) !== undefined ? 1 : 0
    delete event.error;
    return await pool.query('INSERT INTO event SET ?', event)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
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
