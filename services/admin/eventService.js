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

exports.activateUserRegistration = async (regId) => {
	const regData = await getUserRegistrationByRegNumber(regId.toUpperCase())
	if(regData.error) return regData;
	if(regData.is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

  const updateRes = await helperService.updateByField('event_registration', { is_registered: 1 }, 'registration_number', regId)
  if(updateRes.error) return updateRes;

  let { user_id, event_id, title } = regData.data;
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
		const query = `SELECT * FROM event e LEFT JOIN event_registration er ON er.event_id = e.id
                  WHERE er.registration_number = ? AND UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() < e.reg_end_date`
		const data = await pool.query(query, [regId])
		if(data.length === 0){
			return { error: responseMsg('User event registration').NOT_EXIST }
		}
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}
