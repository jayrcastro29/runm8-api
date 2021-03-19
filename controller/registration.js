
const eventRegService = require('../services/eventRegService')
const voucherService = require('../services/voucherService')
const imageService = require('../services/imageService')
const helperService = require('../services/helperService')
const EventRegistration = require('../model/event_registration');
const Participant = require('../model/participant');
const Race = require('../model/race');
const PaymentDetail = require('../model/payment_detail');
const PaymentProof = require('../model/payment_proof');
const ImageFile = require('../model/image_file');
const responseMsg = require('../helper/response');

exports.joinEvent = async (req, res) => {
  let { event_id, category_id, package_id } = req.params;
  let { id } = req.currentUser

  const eventCategoryPack = await eventRegService.getEventCategoryPackage(event_id, category_id, package_id);
  if(eventCategoryPack.error) return res.status(eventCategoryPack.error.status).send(eventCategoryPack);

  const regData = await eventRegService.checkIfUserRegistrationExist(event_id, id)
  if(regData.error || [202, 409].includes(regData.status)) return res.status(regData.status || regData.error.status).send(regData);

  let { package_fee, distance } = eventCategoryPack.data
  let { voucher_id } = req.query;

  const params = await setJoinParams({
    eventRegParams: req.params,
    package_fee,
    voucher_id,
    user: req.currentUser,
    userInfo: req.body,
    distance
  })
  if(params.error) return res.status(params.status).send(params)

  let { eventReg, payment, participant, race } = params;

  const rewards = await eventRegService.createParticipantRewards(package_id, participant.id, req.body.rewards)
  if(rewards.error) return res.status(422).send({ error: rewards.error, status: 422 })

  const joinRes = await eventRegService.joinEvent(eventReg, participant, race, rewards, payment, eventCategoryPack.data)
  if(joinRes.error) return res.status(joinRes.error.status).send(joinRes);

  res.status(joinRes.status).send(joinRes)
}

exports.updateRegDetails = async (req, res) => {
  const { registration_id } = req.params;
  
  const updateable = await isRegDetailsUpdateable(registration_id);
  if(updateable.error) return res.status(updateable.error.status).send(updateable);

  let { participant, registration } = updateable;
  let { event_id } = registration.data;
  let { package_id, category_id } = req.body;

  const eventCategoryPack = await eventRegService.getEventCategoryPackage(event_id, category_id, package_id);
  if(eventCategoryPack.error) return res.status(eventCategoryPack.error.status).send(eventCategoryPack);

  const params = await setUpdateRegParams({
    eventPackage: eventCategoryPack.data,
    bodyParams: req.body,
    eventPackageId: package_id,
    participant: participant.data
  })
  if(params.error) return res.status(422).send(params);

  const update = await eventRegService.updateRegDetails({ params, participantId: participant.data.id, eventRegId: registration_id })
  if(update.error) return res.status(update.error.status).send(update)
  res.status(update.status).send(update);
}

exports.getEventRegistrationDetails = async (req, res) => {
  const response = await eventRegService.getEventRegistrationDetails(req.params.registration_id)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.uploadPaymentProof = async (req, res) => {
  let { event_id } = req.params;
  let authUserId = req.currentUser.id;

  const regData = await eventRegService.getPendingEventRegistration(authUserId, event_id)
  if(regData.error) return res.status(regData.error.status).send(regData)

  let eventRegId = regData.data.id;
  const currentProof = await eventRegService.getEventPaymentProof(eventRegId)
  if(currentProof.error && currentProof.error.status === 500) return res.status(500).send(currentProof)
  if(currentProof.data && !currentProof.data.is_rejected) return res.status(422).send(responseMsg().PENDING_PAYMENT_PROOF)

  const proof = await setProofParams(req.body, authUserId, eventRegId);
  if(proof.error) return res.status(proof.status).send(proof) 

  const upload = await eventRegService.uploadPaymentProof(proof, currentProof);
  if(upload.error) return res.status(upload.error.status).send({ error: image.error, status: 422 })
  res.send(upload)
}

exports.getPaysum = async (req, res) => {
  let { event_id } = req.params;
  let authUserId = req.currentUser.id;

  const regData = await eventRegService.getPaysum(authUserId, event_id)
  if(regData.error) return res.status(regData.error.status).send(regData)
  res.send(regData)
}

const setProofParams = async (params, authUserId, registrationId) => {
  const imageFile = new ImageFile({ path: 'payment', ...params })
  if(imageFile.error.length > 0) return { error: imageFile.error, status: 422 }
  delete imageFile.error

  const imageRes = await imageService.upload(imageFile);
  if(imageRes.error) return { error: imageRes.error.message, status: imageRes.error.status }

  const proof = new PaymentProof({
    user_id: authUserId,
    event_registration_id: registrationId,
    image_url: imageRes.image_url
  })

  if(proof.error.length > 0){
    await imageService.deleteS3ImgByUrl(imageRes.image_url)
    return { error: proof.error, status: 422 }
  }
  delete proof.error;

  return proof
}

const setJoinParams = async ({ voucher_id, package_fee, eventRegParams, user, userInfo, distance }) => {
  let { id, email } = user
  let discount = 0;
  if(voucher_id && package_fee > 0) {
  	const voucher = await voucherService.getUserVoucherById(voucher_id)
    if(voucher.error) return { error: voucher.error.message, status: voucher.error.status };
    discount = voucher.data.discount
  }

  const eventReg = new EventRegistration({
    ...eventRegParams,
    ...{
      user_id: id,
      is_registered: (package_fee - discount) <= 0
    }
  }).validateInsert()
  const payment = new PaymentDetail({
    registration_fee: package_fee,
    discount,
    voucher_id,
    event_registration_id: eventReg.id
  }).validateInsert()
  const participant = new Participant({
    ...userInfo,
    ...{
      event_registration_id: eventReg.id,
      email
    }
  }).validateInsert()
  const race = new Race({ event_registration_id: eventReg.id, goal: distance }).validateInsert()
  const errors = [...eventReg.error, ...participant.error, ...race.error, ...payment.error]
  if(errors.length > 0) return { error: errors, status: 422 }

  delete eventReg.error;
  delete participant.error;
  delete race.error;
  delete payment.error;
  return { eventReg, payment, participant, race }
}

const setUpdateRegParams = async ({ eventPackage, bodyParams, eventPackageId, participant }) => {
  let { package_fee, distance } = eventPackage
  const paymentDetail = new PaymentDetail({ registration_fee: package_fee }).validateUpdate()
  const eventReg = new EventRegistration({
    ...bodyParams,
    is_registered: paymentDetail.total_fee === 0
  }).validateUpdate()
  const participantInfo = new Participant(bodyParams).validateUpdate()
  const race = new Race({ goal: distance }).validateUpdate()

  const errors = [...eventReg.error, ...participantInfo.error, ...race.error, ...paymentDetail.error]
  if(errors.length > 0) return { error: errors, status: 422 }

  const rewardParams = await eventRegService.createParticipantRewards(eventPackageId, participant.id, bodyParams.rewards)
  if(rewardParams.error) return { error: rewardParams.error, status: 422 }

  delete eventReg.error;
  delete participantInfo.error;
  delete race.error;
  delete paymentDetail.error;
  delete rewardParams.error;
  return { eventReg, paymentDetail, participantInfo, race, rewardParams }
}

const isRegDetailsUpdateable = async (eventRegId) => {
  const registration = await helperService.getByField('event_registration', 'id', eventRegId)
  if(registration.error) return registration
  if(registration.data.is_registered) return { error: responseMsg().CANNOT_UPDATE_REG_DETAILS }

  const paymentProof = await helperService.getByField('payment_proof', 'event_registration_id', eventRegId)
  if(paymentProof.error && paymentProof.error.status === 500) return paymentProof
  if(paymentProof.data && !paymentProof.data.is_rejected) return { error: responseMsg().CANNOT_UPDATE_REG_DETAILS }

  const participant = await helperService.getByField('participant', 'event_registration_id', eventRegId)
  if(participant.error) return participant

  return { registration, participant }
}
