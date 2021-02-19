
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')
const eventRegService = require('../services/eventRegService')
const voucherService = require('../services/voucherService')
const imageService = require('../services/imageService')
const helperService = require('../services/helperService')
const EventRegistration = require('../model/event_registration');
const Participant = require('../model/participant');
const Race = require('../model/race');
const PaymentDetail = require('../model/payment_detail');
const RaceSprint = require('../model/race_sprint');
const helper = require('../helper');
const PaymentProof = require('../model/payment_proof');
const ImageFile = require('../model/image_file');
const responseMsg = require('../helper/response')
const Validation = require('../helper/validation')
const SprintSub = require('../model/sprint_submission')

exports.createSprint = async (req, res) => {
  const sprint = new Sprint({...req.body, ...{ user_id: req.currentUser.id } })
  const raceSprints = await this.createRaceSprintsRelation(sprint)
  if(raceSprints.error) return res.status(raceSprints.error.status).send(raceSprints)
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })

  delete sprint.error;
  delete raceSprints.error;

  const sprintRes = await activityService.createSprint(sprint, raceSprints.data)
  if(sprintRes.error) return res.status(sprintRes.error.status).send(sprintRes)
  res.status(sprintRes.status).send(sprintRes)
}

exports.getAllSprints = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const sprints = await activityService.getAllSprints(req.currentUser.id, limit, offset)
  if(sprints.error) return res.status(sprints.error.status).send(sprints)
  res.status(sprints.status).send(sprints)
}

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

  const joinRes = await activityService.joinEvent(eventReg, participant, race, rewards, payment, eventCategoryPack.data)
  if(joinRes.error) return res.status(joinRes.error.status).send(joinRes);

  res.status(joinRes.status).send(joinRes)
}

exports.getActivityLogs = async (req, res) => {
  const filter = {
    type: req.query.type ? req.query.type : '',
    scope: req.query.scope ? req.query.scope : ''
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const logs = await activityService.getActivityLogs(req.currentUser.id, limit, offset, filter)
  if(logs.error) return res.status(logs.error.status).send(logs)
  res.status(logs.status).send(logs)
}

exports.getEventSprints = async (req, res) => {
  const eventReg = await eventRegService.checkIfUserRegistrationExist(req.params.event_id, req.currentUser.id)
  if(eventReg.error) return res.status(eventReg.error.status).send(eventReg)
  if(eventReg.status === 404) return res.status(eventReg.status).send({ error: eventReg })

  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await activityService.getEventSprints(req.currentUser.id, req.params.event_id, limit, offset)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getEventRegistrationDetails = async (req, res) => {
  const response = await eventRegService.getEventRegistrationDetails(req.currentUser.id, req.params.registration_id)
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

exports.submitRun = async (req, res) => {
  const submission = await setRunSubParams(req.body, req.currentUser.id);
  if(submission.error) return res.status(submission.status).send(submission)

  const subRes = await helperService.singleInsert('sprint_submission', submission);
  if(subRes.error){
    await deleteS3ImgByUrl(submission.image_url)
    return res.status(subRes.error.status).send(subRes)
  }

  res.status(200).send(responseMsg().SPRINT_SUBMISSION_CREATED_SUCCESSFULLY)
}

exports.createRaceSprintsRelation = async ({ user_id, id, started_at }) => {
  const races = await eventRegService.getInProgressRaces(user_id, started_at)
  if(races.error) return races

  let raceSprints = []
  if(races.data.length > 0){
    races.data.map((race) => {
      let temp = new RaceSprint({ race_id: race.id, sprint_id: id })
      delete temp.error;
      raceSprints.push(temp)
    })
  }

  return { data: raceSprints }
}

exports.getRunSubmissions = async (req, res) => {
  let { status } = req.query
  const filters = {
    status: ['rejected', 'approved', 'pending'].includes(status) ? status : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const data = await activityService.getAllSubmission(req.currentUser.id, filters, limit, offset)
  res.status(data.status).send(data)
}

exports.getInProgressRaces = async (req, res) => {
  let error = [];
  new Validation(req.params.run_date, error, 'run_date').date().required();
  if(error.length > 0) res.status(422).send({ error: error, status: 422 })
  const data = await eventRegService.getInProgressRaces(req.currentUser.id, req.params.run_date)
  if(data.error) return res.status(data.error.status).send(data)
  res.status(data.status).send(data)
}

// getting other user's sprints
exports.getOtherUserSprints = async (req, res) => {
  const user = await helperService.getByField('user', 'id', req.params.user_id)
  if(user.error) return res.status(user.error.status).send(user.error)

  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const sprints = await activityService.getAllSprints(req.params.user_id, limit, offset)
  if(sprints.error) return res.status(sprints.error.status).send(sprints)
  res.status(sprints.status).send(sprints)
}

// getting other user's event sprints
exports.getOtherUserEventSprints = async (req, res) => {
  let { event_id, user_id } = req.params;
  const eventReg = await eventRegService.checkIfUserRegistrationExist(event_id, user_id)
  if(eventReg.error) return res.status(eventReg.error.status).send(eventReg)
  if(eventReg.status === 404) return res.status(eventReg.status).send({ error: eventReg })

  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await activityService.getEventSprints(user_id, event_id, limit, offset)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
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
    await deleteS3ImgByUrl(imageRes.image_url)
    return { error: proof.error, status: 422 }
  }
  delete proof.error;

  return proof
}

const setRunSubParams = async (params, authUserId) => {
  let errors = []
  new Validation(params.image_data, errors, 'image_data').required().dataURI()
  if(errors.length > 0) return { error: errors, status: 422 }

  const imageFile = new ImageFile({ path: 'run_submit', data: params.image_data })
  if(imageFile.error.length > 0) return { error: imageFile.error, status: 422 }
  delete imageFile.error

  const imageRes = await imageService.upload(imageFile);
  if(imageRes.error) return { error: imageRes.error.message, status: imageRes.error.status }

  const submission = new SprintSub({...params, image_url: imageRes.image_url, user_id: authUserId })
  if(submission.error.length > 0){
    await deleteS3ImgByUrl(imageRes.image_url)
    return { error: submission.error, status: 422 }
  }

  delete submission.error;
  return submission
}

const deleteS3ImgByUrl = async (url) => {
  const delSrc = new URL(url).pathname.slice(1)
  await imageService.delete(delSrc)
}

const setJoinParams = async ({ voucher_id, package_fee, eventRegParams, user, userInfo, distance }) => {
  let { id, email } = user
  let discount = 0;
  if(voucher_id && package_fee > 0) {
  	const voucher = await voucherService.getUserVoucherById(voucher_id)
    if(voucher.error) return { error: voucher.error.message, status: voucher.error.status };
    discount = voucher.data.discount
  }

  const eventReg = new EventRegistration({ ...eventRegParams,
    ...{
      user_id: id,
      is_registered: (package_fee - discount) <= 0
    }
  })
  const payment = new PaymentDetail({ registration_fee: package_fee, discount, voucher_id, event_registration_id: eventReg.id })
  const participant = new Participant({...userInfo, ...{ event_registration_id: eventReg.id, email } })
  const race = new Race({ event_registration_id: eventReg.id, goal: distance })
  const errors = [...eventReg.error, ...participant.error, ...race.error, ...payment.error]
  if(errors.length > 0) return { error: errors, status: 422 }
  return { eventReg, payment, participant, race }
}
