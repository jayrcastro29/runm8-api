
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')
const eventRegService = require('../services/eventRegService')
const imageService = require('../services/imageService')
const helperService = require('../services/helperService')
const RaceSprint = require('../model/race_sprint');
const helper = require('../helper');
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
  let { activity_type } = req.query;
  let filters = {
    activity_type: activity_type || null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const sprints = await activityService.getAllSprints(req.currentUser.id, limit, offset, filters)
  if(sprints.error) return res.status(sprints.error.status).send(sprints)
  res.status(sprints.status).send(sprints)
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

exports.submitRun = async (req, res) => {
  const submission = await setRunSubParams(req.body, req.currentUser.id);
  if(submission.error) return res.status(submission.status).send(submission)

  const subRes = await helperService.singleInsert('sprint_submission', submission);
  if(subRes.error){
    await imageService.deleteS3ImgByUrl(submission.image_url)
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

const setRunSubParams = async (params, authUserId) => {
  let errors = []
  new Validation(params.image_data, errors, 'image_data').required().dataURI()
  if(errors.length > 0) return { error: errors, status: 422 }

  const submission = new SprintSub({...params, user_id: authUserId }).validate()
  if(submission.error.length > 0) return { error: submission.error, status: 422 }

  const imageFile = new ImageFile({ path: 'run_submit', data: params.image_data })
  if(imageFile.error.length > 0) return { error: imageFile.error, status: 422 }
  delete imageFile.error

  const imageRes = await imageService.upload(imageFile);
  if(imageRes.error) return { error: imageRes.error.message, status: imageRes.error.status }

  const image = new SprintSub({ image_url: imageRes.image_url }).validateImage();
  if(image.error.length > 0) {
    await imageService.deleteS3ImgByUrl(imageRes.image_url)
    return { error: image.error, status: 422 }
  }

  submission.image_url = image.image_url

  delete submission.error;
  return submission
}
