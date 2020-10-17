const pool = require('../config/db')
const responseMsg = require('../helper/response')
const helperService = require('./helperService')
const eventService = require('./eventService')

exports.getUserRegistration = async (eventId, userId) => {
	try{
		const data = await pool.query('SELECT * FROM event_registration WHERE event_id = ? AND user_id = ?', [eventId, userId])
		if(data.length > 0){
			if(data[0].is_registered === 1) return responseMsg().EVENT_ALREADY_JOINED
			return responseMsg().EXISTING_REGISTRATION_PENDING
		}
		return { status: 200, data }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getEventCategoryPackage = async (eventId, categoryId, packageId) => {
	try {
		const query = `SELECT e.*, CONCAT('(', ROUND(ec.distance), 'K) ', e.title) as name, ep.package_fee FROM event e
					LEFT JOIN event_category ec ON ec.event_id = e.id
					LEFT JOIN event_package ep ON ep.event_id = e.id
					WHERE e.id = ? AND ec.id = ? AND ep.id = ? AND UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() <= e.reg_end_date`
		const data = await pool.query(query, [eventId, categoryId, packageId])
		if(data.length === 0){
			return { error: responseMsg('Event, Category or Package').ERROR_NOT_FOUND }
		}
		return { status: 200, data: data[0] }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}
  
exports.createEventRegistration = async (eventParam) => {
	const suffix = generateRegCode(7)
	const regNumber = `${eventParam.event_id.slice(0,8)}-${suffix}`
	eventParam.registration_number = regNumber.toUpperCase();

	const saveReg = await helperService.singleInsert('event_registration', eventParam)
	if(saveReg.error) return saveReg;

	return { registration_number: regNumber }
}

exports.getRaces = async (userId) => {
	const races = await getUserActiveRaces(userId);
	if(races.error || races.data.length === 0) return races;

	const racesWithImage = await getRaceEventImages(races.data, []);
	if(racesWithImage.error) return racesWithImage;

	return { data: racesWithImage, status: 200, total_count: racesWithImage.length };
}

exports.getEventParticipants = async (authUserId, eventId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.user_id IS NOT NULL, 1, 0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM event_registration er
									LEFT JOIN user u ON u.id = er.user_id
									LEFT JOIN person p ON p.user_id = er.user_id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE er.event_id = ? AND er.is_registered = 1 ORDER BY er.created_at DESC LIMIT ? OFFSET ?`
		const data = await pool.query(query, [authUserId, authUserId, eventId, limit, offset])
		return { data, count: data.length, status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchEventParticipants = async (authUserId, eventId, limit, offset, keyword) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.user_id IS NOT NULL, 1, 0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM event_registration er
									LEFT JOIN user u ON u.id = er.user_id
									LEFT JOIN person p ON p.user_id = er.user_id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND
										er.event_id = ? AND er.is_registered = 1 ORDER BY er.created_at DESC LIMIT ? OFFSET ?`
		const data = await pool.query(query, [authUserId, authUserId, keyword, eventId, limit, offset])
		return { data, count: data.length, status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getParticipantTotal = async (eventId) => {
  try {
    const data = await pool.query('SELECT COUNT(*) as total_count FROM event_registration WHERE event_id = ? AND is_registered = 1', [eventId])
    return { status: 200, total_count: data[0].total_count }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.activateUserRegistration = async (regId) => {
	const regData = await getUserRegistrationByRegId(regId)
	if(regData.error) return regData;
	if(regData.is_registered === 1) return responseMsg().REGISTRATION_ALREADY_ACTIVATED

	try {
		const query = `UPDATE event_registration SET is_registered = 1 WHERE registration_number = ?`
		await pool.query(query, [regId])
		return responseMsg().REGISTRATION_ACTIVATED_SUCCESSFULLY
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getUserActiveRaces = async (userId) => {
	try {
		const query = `SELECT r.id, er.registration_number, er.id as event_registration_id, er.event_id, er.event_category_id, er.event_package_id,
									r.total_distance, r.total_duration, r.pacing, r.is_completed, e.title, e.start_date, e.end_date, ec.distance as goal
									FROM event_registration er LEFT JOIN event e ON er.event_id = e.id
									LEFT JOIN race r ON er.id = r.event_registration_id
									LEFT JOIN event_category ec ON ec.id = er.event_category_id
									WHERE er.user_id = ? AND er.is_registered = 1 AND UTC_TIMESTAMP < e.end_date
									ORDER BY e.start_date DESC;`
		const data = await pool.query(query, [userId])
		return { data, status: 200, total_count: data.length }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getRaceEventImages = async (races, tempRaces = []) => {
  let currentEvent = races[0]

  const images = await eventService.getEventImagesByEventId(currentEvent.event_id)
  if(images.error) return images

  tempRaces.push({ ...currentEvent, ...{ images: images.data }})

  races.shift()
  if(races.length !== 0) {
    await getRaceEventImages(races, tempRaces)
  }
  return tempRaces
}

const getUserRegistrationByRegId = async (regId) => {
	try{
		const query = `SELECT * FROM event e LEFT JOIN event_registration er ON er.event_id = e.id
									WHERE er.registration_number = ? AND UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() < e.start_date`
		const data = await pool.query(query, [regId])
		if(data.length === 0){
			return { error: responseMsg('User event registration').NOT_EXIST }
		}
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const generateRegCode = (length) => {
	const result           = '';
	const characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	const charactersLength = characters.length;
	for ( let i = 0; i < length; i++ ) {
		result += characters.charAt(Math.floor(Math.random() * charactersLength));
	}
	return result;
}