const pool = require('../config/db')
const responseMsg = require('../helper/response')
const helper = require('../helper')
const eventService = require('./eventService')
const imageService = require('./imageService')
const helperService = require('./helperService')
const activityService = require('./activityService')
const adminEventService = require('./admin/eventService')
const EmailService = require('./emailService')
const emailService = new EmailService()
const ParticipantRewardList = require('../model/participant_reward_list');
const CONSTANTS = require('../helper/constants')
const sprintService = require('./sprintService')
const notificationService = require('./notificationService')
const voucherService = require('./voucherService')

exports.joinEvent = async (eventReg, participant, race, rewards, payment, event) => {
	const joinRes = await helperService.singleInsert('event_registration', eventReg)
  if(joinRes.error) return joinRes;

	const paymentRes = await helperService.singleInsert('payment_detail', payment)
  if(paymentRes.error) return paymentRes;

	const participantRes = await helperService.singleInsert('participant', participant)
  if(participantRes.error) return participantRes;

	let { id, event_registration_id, first_name, last_name,
		mobile_number, email, created_at, ...updateParams } = participant;
	const address = await helperService.updateByField('address', updateParams, 'user_id', eventReg.user_id )
  if(address.error) return address;

	const raceREs = await helperService.singleInsert('race', race)
  if(raceREs.error) return raceREs;

  if(rewards.list){
    const rewardRes = helperService.insert('participant_reward', rewards.list)
    if(rewardRes.error) return rewardRes;
  }

  if(eventReg.is_registered){
    const logRes = await activityService.createJoinEventLog(eventReg.user_id, event);
    if(logRes.error) return logRes;
    const updateRace = await sprintService.onJoinUpdateRace(eventReg.user_id, event.id, eventReg.id );
    if(updateRace.error) return updateRace;

		await notificationService.sendEventFreeReg({ ...eventReg, title: event.title })
    return responseMsg().EVENT_REGISTRATION_SUCCESSFUL
  }

  if(payment.voucher_id){
    const voucherRes = await voucherService.decreaseUserVoucher(payment.voucher_id, 1)
    if(voucherRes.error) return voucherRes
  }

	await notificationService.sendPaidRegPending({ ...eventReg, title: event.title })
  return responseMsg().EVENT_REGISTRATION_PENDING
}

exports.updateRegDetails = async ({ params, eventRegId, participantId }) => {
	let { eventReg, paymentDetail, participantInfo, race, rewardParams } = params;
	if(Object.keys(eventReg).length > 0){
		const updateEventReg = await helperService.updateByField('event_registration', eventReg, 'id', eventRegId)
		if(updateEventReg.error) return updateEventReg;
	}

	if(Object.keys(paymentDetail).length > 0){
		const updatePayment = await helperService.updateByField('payment_detail', paymentDetail, 'event_registration_id', eventRegId)
		if(updatePayment.error) return updatePayment;
	}

	if(Object.keys(participantInfo).length > 0){
		const updateParticipant = await helperService.updateByField('participant', participantInfo, 'id', participantId)
		if(updateParticipant.error) return updateParticipant;
	}

	if(Object.keys(race).length > 0){
		const updateRace = await helperService.updateByField('race', race, 'event_registration_id', eventRegId)
		if(updateRace.error) return updateRace;
	}

	if(rewardParams.list.length > 0){
		const deleteQ = `WHERE participant_id = ?`
		const deleteRewards = await helperService.deleteByQuery('participant_reward', deleteQ, [participantId])
		if(deleteRewards.error) return deleteRewards;
	
		const insertRaces = await helperService.insert('participant_reward', rewardParams.list)
		if(insertRaces.error) return insertRaces;
	}

	return responseMsg().UPDATE_REG_DETAILS_SUCCESSFUL
}

exports.checkIfUserRegistrationExist = async (eventId, userId) => {
	try{
		const data = await pool.query('SELECT * FROM event_registration WHERE event_id = ? AND user_id = ?', [eventId, userId])
		if(data.length === 0) return responseMsg('Event registration').NOT_EXIST
		if(data[0].is_registered === 1) return responseMsg().EVENT_ALREADY_JOINED
		return responseMsg().EXISTING_REGISTRATION_PENDING
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getEventCategoryPackage = async (eventId, categoryId, packageId) => {
	try {
		const query = `SELECT e.*, CONCAT('(', ROUND(ec.distance), 'K) ', e.title) as title,
						ec.distance, ep.package_fee FROM event e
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

exports.getRaces = async (userId, filter) => {
	const races = await this.getUserActiveRaces(userId, filter);
	if(races.error || races.data.length === 0) return races;

	const racesWithImage = await getRaceEventImages(races.data, []);
	if(racesWithImage.error) return racesWithImage;

	return { data: racesWithImage, status: 200, total_count: racesWithImage.length };
}

exports.getEventParticipants = async (authUserId, eventId, limit, offset) => {
	try {
		const query = `SET @authUser:= ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1, 0) as is_following,
										IF(u.id = @authUser, 1, 0) as is_me FROM event_registration er
									LEFT JOIN user u ON u.id = er.user_id
									LEFT JOIN person p ON p.user_id = er.user_id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE er.event_id = ?
									AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									)
									ORDER BY er.created_at DESC LIMIT ? OFFSET ?`
		const data = await pool.query(query, [authUserId, eventId, limit, offset])
		return { data: data[1], count: data[1].length, status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchEventParticipants = async (authUserId, eventId, limit, offset, keyword) => {
	try {
		const query = `SET @authUser:= ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1, 0) as is_following,
										IF(u.id = @authUser, 1, 0) as is_me FROM event_registration er
									LEFT JOIN user u ON u.id = er.user_id
									LEFT JOIN person p ON p.user_id = er.user_id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?)
									AND er.event_id = ?
									AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									) ORDER BY er.created_at DESC LIMIT ? OFFSET ?`
		const data = await pool.query(query, [authUserId, keyword, eventId, limit, offset])
		return { data: data[1], count: data[1].length, status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getParticipantTotal = async (eventId) => {
  try {
    const data = await pool.query('SELECT COUNT(*) as total_count FROM event_registration WHERE event_id = ?', [eventId])
    return { status: 200, total_count: data[0].total_count }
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

exports.getEventRegistrationDetails = async (eventRegId) => {
	const eventReg = await helperService.getByField('event_registration', 'id', eventRegId);
	if(eventReg.error) return eventReg;

	let { event_id, user_id } = eventReg.data;
	const event = await adminEventService.getEventById(event_id);
	if(event.error) return event;

	let { limit, offset } = helper.limitPage()
  const participants = await this.getEventParticipants(user_id, event_id, limit, offset);
  if(participants.error) return participants;

  const participantCount = await this.getParticipantTotal(event_id)
  if(participantCount.error) return participantCount;

  const images = await eventService.getEventImagesByEventId(event_id)
  if(images.error) return images;

	const category = await getEventRegistrationCategory(eventRegId);
  if(category.error) return category;

	const tempReward = await getRegistrationEntitlements(eventRegId)
  if(tempReward.error) return tempReward;

	const entitlements = await getRewardImages(tempReward.data)
  if(entitlements.error) return entitlements;

	const package = await getEventRegistrationPackage(eventRegId);
  if(package.error) return package;

	const participant = await getParticipantInfo(eventRegId);
  if(participant.error) return participant;

	return {
		status: 200,
		data: {
			...event.data,
			event_registration_id: eventReg.data.id,
			event_category_id: eventReg.data.event_category_id,
			images: images.data,
			category: category.data.distance,
			participants: participants.data,
			total_participants: participantCount.total_count,
			entitlements,
			package: package.data,
			participant: participant.data
		}
	}
}

exports.uploadPaymentProof = async (payment, currentProof) => {
	let { image_url, event_registration_id } = payment
	if(currentProof.data){
		const params = { is_rejected: 0, image_url }
		const paymentRes = await helperService.updateByField('payment_proof', params, 'event_registration_id', event_registration_id)
		if(paymentRes.error) return await onPaymentProofError(image_url, paymentRes)

		const delSrc = new URL(currentProof.data.image_url).pathname.slice(1)
		const delImgRes = await imageService.delete(delSrc)
		if(delImgRes.error) return delImgRes
	}else{
		const paymentRes = await helperService.singleInsert('payment_proof', payment)
		if(paymentRes.error) return await onPaymentProofError(image_url, paymentRes)
	}

  return responseMsg().PAYMENT_PROOF_CREATED_SUCCESSFULLY
}

exports.getPaysum = async (authUserId, eventId) => {
	const regDetails = await getRegistrationDetails(authUserId, eventId)
	if(regDetails.error) return regDetails;

	let eventRegId = regDetails.data.id;
	const currentProof = await this.getEventPaymentProof(eventRegId)
  if(currentProof.error){
    if(currentProof.error.status === 500) return currentProof
		currentProof.data = []
		delete currentProof.error;
  }

  const entitlements = await getRegistrationEntitlements(eventRegId);
  if(entitlements.error) return entitlements

	const participant = await getParticipantInfo(eventRegId);
  if(participant.error) return participant;

	return {
		data: {
			...regDetails.data,
			entitlements: entitlements.data,
			payment_proof: currentProof.data,
			participant: participant.data
		},
		status: 200
	}
}

const getParticipantInfo = async (regId) => {
	try {
		const query = `SELECT p.* FROM participant p
									LEFT JOIN event_registration er ON er.id = p.event_registration_id
									WHERE er.id = ?`
		const data = await pool.query(query, [regId])
		if(data.length == 0) return { error: responseMsg('Participant').NOT_EXIST }
		return { data: data[0], status: 200 }
	} catch (error) {
		return { error: error.sqlMessage, status: 500 }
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

const getRegistrationEntitlements = async (eventRegId) => {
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

const getRewardImages = async (rewards, rewardWithImg = []) => {
	if(rewards.length === 0) return rewardWithImg;

	const images = await eventService.getRewardImagesByRewardId(rewards[0].reward_id);
  if(images.error) return images

	rewards[0].images = images.data
	rewardWithImg.push(rewards[0])

	rewards.shift();
	return await getRewardImages(rewards, rewardWithImg)
}

const getEventRegistrationPackage = async (eventRegId) => {
	try {
		const query = `SELECT p.id, er.event_package_id, ep.name, ep.package_fee, p.discount, p.total_fee FROM event_registration er
									LEFT JOIN payment_detail p ON p.event_registration_id = er.id
									LEFT JOIN event_package ep ON ep.id = er.event_package_id
									WHERE er.id = ?`
		const data = await pool.query(query, [eventRegId])
		if(data.length === 0) return { error: responseMsg('Package').NOT_EXIST }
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

exports.getUserActiveRaces = async (userId, filters = {}) => {
	let { completed, started } = filters;
	let filter = completed != undefined ? `AND r.is_completed = ${completed}` : ''
	filter+= started ? ` AND UTC_TIMESTAMP() >= e.start_date` : ''
	try {
		const query = `SELECT r.id, er.registration_number, er.id as event_registration_id, er.event_id, er.event_category_id, er.event_package_id,
									r.total_distance, r.total_duration, r.pacing, r.is_completed, r.completed_at, e.title, e.start_date, e.end_date, e.sub_end_date, ec.distance as goal
									FROM event_registration er LEFT JOIN event e ON er.event_id = e.id
									LEFT JOIN race r ON er.id = r.event_registration_id
									LEFT JOIN event_category ec ON ec.id = er.event_category_id
									WHERE er.user_id = ? AND er.is_registered = 1 AND UTC_TIMESTAMP() < e.sub_end_date ${filter}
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

exports.getPendingEventRegistration = async (authUserId, eventId) => {
	try{
		const query = `SELECT er.* FROM event_registration er
									LEFT JOIN event e ON e.id = er.event_id
									WHERE er.is_registered = 0 AND er.user_id = ? AND er.event_id = ?
									AND UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() <= e.reg_end_date;`
		const data = await pool.query(query, [authUserId, eventId])
		if(data.length === 0) return { error: responseMsg('Event registration').NOT_EXIST }
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getEventPaymentProof = async (eventRegId) => {
	try{
		const query = `SELECT pp.* FROM payment_proof pp
									LEFT JOIN event_registration er ON er.id = pp.event_registration_id
									LEFT JOIN event e ON e.id = er.event_id
									WHERE er.is_registered = 0 AND er.id = ?`
		const data = await pool.query(query, [eventRegId])
		if(data.length === 0) return { error: responseMsg('Payment proof').NOT_EXIST }
		return { status: 200, data: data[0] }
	}catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getInProgressRaces = async (userId, sprintDate) => {
  try {
		const query = `SET @sprintDate = ?;
									SELECT r.id, e.title FROM event_registration er
									LEFT JOIN event e ON e.id = er.event_id
									LEFT JOIN race r ON r.event_registration_id = er.id
									WHERE UTC_TIMESTAMP() >= e.start_date AND UTC_TIMESTAMP() <= e.sub_end_date
									AND @sprintDate >= e.start_date AND @sprintDate <= e.end_date
                  AND er.user_id = ? AND r.is_completed = 0 AND er.is_registered = 1;`
    const data = await pool.query(query, [sprintDate, userId])
    return { status: 200, data: data[1] }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const onPaymentProofError = async (url, error) => {	
	const delSrc = new URL(url).pathname.slice(1)
	const delImgRes = await imageService.delete(delSrc)
	if(delImgRes.error) return delImgRes
	return error
}

const getRegistrationDetails = async (authUserId, eventId) => {
	try {
		const query = `SELECT er.id, er.is_registered, er.registration_number, e.title, ep.name, ec.distance,
										p.registration_fee, p.discount, p.total_fee FROM event_registration er
									LEFT JOIN event e ON e.id = er.event_id
									LEFT JOIN event_category ec ON ec.id = er.event_category_id
									LEFT JOIN event_package ep ON ep.id = er.event_package_id
									LEFT JOIN payment_detail p ON p.event_registration_id = er.id
									WHERE er.user_id = ? AND er.event_id = ?;`
		const data = await pool.query(query, [authUserId, eventId])
		if(data.length === 0) return { error: responseMsg('Registration summary').NOT_EXIST }
		return { data: data[0], status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}
