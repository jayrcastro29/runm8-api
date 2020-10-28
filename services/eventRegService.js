const pool = require('../config/db')
const responseMsg = require('../helper/response')
const helper = require('../helper')
const eventService = require('./eventService')
const EmailService = require('./emailService')
const emailService = new EmailService()
const ParticipantRewardList = require('../model/participant_reward_list');
const itemService = require('./itemService')

exports.checkIfUserRegistrationExist = async (eventId, userId) => {
	try{
		const data = await pool.query('SELECT * FROM event_registration WHERE event_id = ? AND user_id = ?', [eventId, userId])
		if(data.length > 0){
			if(data[0].is_registered === 1) return responseMsg().EVENT_ALREADY_JOINED
			return responseMsg().EXISTING_REGISTRATION_PENDING
		}
		return { status: 200 }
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
	const regData = await getUserRegistrationByRegNumber(regId.toUpperCase())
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

exports.createParticipantRewards = async (packageId, participantId, paramRewards = {}) => {
  const rewards = await eventService.getRewardsByPackageId(packageId);
  if(rewards.error) return rewards

  if(rewards.data.length === 0) return null
  const err = await validateParticipantRewards( Object.assign([], rewards.data), Object.assign([], paramRewards) )
  if(err.error) return err

  let rewardParam = rewards.data.map(reward => { return { reward_id: reward.id, attributes: paramRewards[reward.id] } })
  const participantRewards = new ParticipantRewardList({ list: rewardParam, participant_id: participantId })

  if(participantRewards.error.length > 0 ) return { error: { status: 422, error: participantRewards.error }}
  delete participantRewards.error;
  return participantRewards;
}

exports.sendInstructionEmail = async (eventReg, payment, email) => {
  let mail = { // monkey patch
    receiver: email,
    subject: 'Complete Event Registration',
		text_body:`Your Registration Code: ${eventReg.registration_number}
							Registration Fee: ${payment.registration_fee}
							Discount (Voucher): ${payment.discount}
							Total Amount: ${payment.total_fee}

							Please pay the total amount through gcash and send to 09123456789.
							After payment, send us a proof of payment with the registration number and participant email.`
	}
  return await emailService.sendEmail(mail)
}

exports.getUserVoucher = async (voucherId) => {
	if(!voucherId) return { discount: 0 };
	const voucher = await getUserVoucherById(voucherId)
  if(voucher.error) return voucher;

  let discount = 0;
	discount = voucher.data.discount
	const voucherRes = await itemService.updateUserVoucher(voucher.data.id, 1, 'decrease')
	if(voucherRes.error) return voucherRes
	return { discount };
}

exports.getEventRegistrationDetails = async (authUserId, eventRegId) => {
	const eventReg = await getUserRegistrationByRegId(eventRegId);
	if(eventReg.error) return eventReg;

	let { event_id } = eventReg.data;
	const event = await eventService.getEventById(event_id);
	if(event.error) return event;

	let { limit, offset } = helper.limitPage()
  const participants = await this.getEventParticipants(authUserId, event_id, limit, offset);
  if(participants.error) return participants;

  const participantCount = await this.getParticipantTotal(event_id)
  if(participantCount.error) return participantCount;

  const images = await eventService.getEventImagesByEventId(event_id)
  if(images.error) return images;

	const category = await getEventRegistrationCategory(eventRegId);
  if(images.error) return images;

	const entitlements = await getEventRegistrationEntitlements(eventRegId)
  if(entitlements.error) return entitlements;

	const package = await getEventRegistrationPackage(eventRegId);
  if(package.error) return package;

	return {
		status: 200,
		data: {
			...event.data,
			images: images.data,
			category: category.data.distance,
			participants: participants.data,
			total_participants: participantCount.total_count,
			entitlements: entitlements.data,
			package: package.data
		}
	}
}

const getEventRegistrationCategory = async (eventRegId) => {
	try {
		const query = `SELECT ec.* FROM event_registration er LEFT JOIN event_category ec
									ON ec.id = er.event_category_id WHERE er.id = ?`
		const data = await pool.query(query, [eventRegId])
		if(data.length === 0) return { error: responseMsg('Category').NOT_EXIST }
		return { data: data[0], status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getEventRegistrationEntitlements = async (eventRegId) => {
	try {
		const query = `SELECT e.name, pr.id, pr.reward_id, pr.attributes FROM event_registration er
									LEFT JOIN participant p ON p.event_registration_id = er.id
									LEFT JOIN participant_reward pr ON pr.participant_id = p.id
									LEFT JOIN event_reward e ON e.id = pr.reward_id
									WHERE er.id = ?`
		const data = await pool.query(query, [eventRegId])
		return { data, status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getEventRegistrationPackage = async (eventRegId) => {
	try {
		const query = `SELECT p.id, er.event_package_id, ep.name, ep.package_fee, p.discount, p.total_fee FROM event_registration er
									LEFT JOIN payment_detail p ON p.id = er.payment_detail_id
									LEFT JOIN event_package ep ON ep.id = er.event_package_id
									WHERE er.id = ?`
		const data = await pool.query(query, [eventRegId])
		if(data.length === 0) return { error: responseMsg('Category').NOT_EXIST }
		return { data: data[0], status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const validateParticipantRewards = async (rewards, paramRewards = {}, error = []) => {
  if(rewards.length === 0) return error.length > 0 ? { error: { status: 422, error } } : {}

  let currentReward = rewards[0]
  let userReward = paramRewards[currentReward.id]

  const attrs = await eventService.getRewardAttrByRewardId(currentReward.id)
	if(attrs.error) return attrs;
	
  if(attrs.data.length !== 0){
    if(!userReward){
      error.push( { field: 'reward.attribute', message: `Attribute for reward id '${currentReward.id}' is required.` })
    }else{
      if(userReward.constructor !== ({}).constructor) {
        error.push( { field: 'reward.attribute', message: `Invalid object data for reward id '${currentReward.id}'.` })
      }else{
        const attrError = await validateRewardAttribute(attrs.data, userReward, currentReward.id)
        error = [...error, ...attrError]
      }
    }
  }

  rewards.shift();
  return validateParticipantRewards(rewards, paramRewards, error)
}

const validateRewardAttribute = (rewardAttr, userAttr, rewardId, error = []) => {
  rewardAttr.map((attr) => {
    if(!userAttr[attr.name]){
      error.push({ field: 'reward.attribute', message: `Attribute '${attr.name}' for reward '${rewardId}' does not match options: ${JSON.parse(attr.options).join(', ')}.` })
    }else{
      if(!JSON.parse(attr.options).includes(userAttr[attr.name])){
        error.push({ field: 'reward.attribute', message: `Invalid '${attr.name}' for reward id '${rewardId}'.` })
      }
    }
  })
  return error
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

const getUserRegistrationByRegNumber = async (regId) => {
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

const getUserRegistrationByRegId = async (eventRegId) => {
	try{
		const data = await pool.query('SELECT * FROM event_registration WHERE id = ?', [eventRegId])
		if(data.length === 0) return { error: responseMsg('Event registration').NOT_EXIST }
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getUserVoucherById = async (id) => {
	try {
		const query = 'SELECT * FROM voucher WHERE quantity > 0 AND id = ?';
		const data = await pool.query(query, [id])
		if(data.length === 0) return { error: responseMsg('Voucher').NOT_EXIST }
		return { status: 200, data: data[0] }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}
