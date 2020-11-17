const pool = require('../../config/db');
const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const activityService = require('../activityService')
const imageService = require('../imageService')
const ImageList = require('../../model/image_list')
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

exports.saveEvent = async (event, imageFiles) => {
  delete event.error;
  const eventRes = await helperService.singleInsert('event', event)
  if(eventRes.error) return await deleteEventOnError(event.id, eventRes)

  const imageLinks = await imageService.multiUpload(imageFiles);

  if(imageLinks.error.length > 0){
    return await deleteEventOnError(event.id, { error: { status: 500, error: imageLinks.error } }, imageLinks.imgUrls)
  }

  const images = new ImageList(Object.assign([], imageLinks.imgUrls), event.id, null, 'event', 'required')
  if(images.error.length > 0){
    return await deleteEventOnError(event.id, { error: { status: 500, error: images.error } }, imageLinks.imgUrls)
  }

  delete images.error;
  const imageRes = await helperService.insert('image', images.list)
  if(imageRes.error) return await deleteEventOnError(event.id, imageRes, imageLinks.imgUrls)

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

const deleteEventOnError = async (id, error, s3Images) => {
  const eventRes = await helperService.delete('event', id )
  if(eventRes.error) return eventRes;
  const imageRes = await helperService.deleteByQuery('image', `WHERE secondary_ref_id = ? AND type = 'event'`, [id] )
  if(imageRes.error) return imageRes;

  if(s3Images){
    s3Images.map( async (a) => {
      let key = a.src.replace(`${env.AWS_S3}/`, '');
      await imageService.delete(key)
    })
  }
  return error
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
