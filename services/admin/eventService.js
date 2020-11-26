const pool = require('../../config/db');
const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const activityService = require('../activityService')

exports.saveEvent = async (event, packages, categories, images, rewardAttr) => {
  const eventRes = await createEvent(event, packages.list)
  if(eventRes.error) return await deleteEventOnError(event.id, eventRes)

  const categoryRes = await helperService.insert('event_category', categories.list)
  if(categoryRes.error) return await deleteEventOnError(event.id, categoryRes)

  const packagesRes = await helperService.insert('event_package', packages.list)
  if(packagesRes.error) return await deleteEventOnError(event.id, packagesRes)

  if(rewardAttr.rewards.length > 0) {
    const rewardRes = await helperService.insert('event_reward', rewardAttr.rewards)
    if(rewardRes.error) return await deleteEventOnError(event.id, rewardRes)
    
    const attrRes = await helperService.insert('reward_attribute', rewardAttr.attributes)
    if(attrRes.error) return await deleteEventOnError(event.id, attrRes)
  }

  const imagesRes = await helperService.insert('image', [...images.list, ...rewardAttr.images])
  if(imagesRes.error) return await deleteEventOnError(event.id, imagesRes)

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.activateUserRegistration = async (regId) => {
	const regData = await getUserRegistrationByRegNumber(regId.toUpperCase())
	if(regData.error) return regData;
	if(regData.is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

  const fields = { is_registered: 1, registered_at: new Date() }
  const updateRes = await helperService.updateByField('event_registration', fields, 'registration_number', regId)
  if(updateRes.error) return updateRes;

  let { user_id, event_id, title } = regData.data;
  const logRes = await activityService.createJoinEventLog(user_id, { id: event_id, title }, );
  if(logRes.error) return logRes;

  return responseMsg().REGISTRATION_ACTIVATED_SUCCESSFULLY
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
