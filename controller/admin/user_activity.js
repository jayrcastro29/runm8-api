const helper = require('../../helper')
const adminActivityService = require('../../services/admin/activityService')
const Sprint = require('../../model/sprint')
const responseMsg = require('../../helper/response')
const ManualSprint = require('../../model/manual_sprint')
const Validation = require('../../helper/validation')
const helperService = require('../../services/helperService')
const activityService = require('../../services/activityService')
const activityController = require('../../controller/activity')
const registrationController = require('../../controller/registration')

exports.getAllSubmission = async (req, res) => {
  let { status, user, type } = req.query
  const filters = {
    status: ['rejected', 'approved', 'pending'].includes(status) ? status : null,
    user: user || null,
    type: ['ride', 'run'].includes(type) ? type : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const data = await adminActivityService.getAllSubmission(filters, limit, offset)
  res.status(data.status).send(data)
}

exports.approvedRunSubmission = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id);
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  const params = setManualSprintParams(runSubmission.data)
  if(params.error) return res.status(422).send(params)

  let { manualSprint, sprint } = params;

  const approveRes = await adminActivityService.approvedRunSub(req.params.id, sprint, manualSprint)
  res.status(approveRes.status).send(approveRes)
}

exports.rejectRunSubmission = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id);
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  let error = [];
  let { remark } = req.body;
  new Validation(remark, error, 'remark').required().notEmpty()
  if(error.length > 0) return res.status(422).send({ error, status: 422 })

  const updateRes = await adminActivityService.updateRunSubmission(req.params.id, { remark, status: 'rejected' })
  if(updateRes.error) return res.status(updateRes.status).send(updateRes)
  return res.status(200).send(responseMsg().RUN_SUBMISSION_REJECTED)
}

exports.deleteUserSprints = async (req, res) => {
  let { sprint_id } = req.params

  const sprint = await helperService.getByField('sprint', 'id', sprint_id)
  if(sprint.error) return res.status(sprint.error.status).send(sprint);

  const data = await adminActivityService.deleteSprint(sprint_id);
  res.send(data)
}

exports.insertUserSprint = async (req, res) => {
  let { user_id } = req.params;
  const sprint = new Sprint({...req.body, ...{ user_id } })
  const raceSprints = await activityController.createRaceSprintsRelation(sprint)
  if(raceSprints.error) return res.status(raceSprints.error.status).send(raceSprints)
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })

  delete sprint.error;
  delete raceSprints.error;

  const sprintRes = await activityService.createSprint(sprint, raceSprints.data)
  if(sprintRes.error) return res.status(sprintRes.error.status).send(sprintRes)
  res.status(sprintRes.status).send(sprintRes)
}

exports.registerUserEvent = async (req, res) => {
  let { user_id } = req.params;
  let { event_category_id, package_id } = req.body;
  let temp = {};

  const user = await helperService.getByField('user', 'id', user_id);
  if(user.error) return res.status(user.error.status).send(user);

  const person = await helperService.getByField('person', 'user_id', user_id);
  if(person.error) return res.status(person.error.status).send(person);

  const address = await helperService.getByField('address', 'user_id', user_id);
  if(address.error) return res.status(address.error.status).send(address);

  temp = req;
  temp.params = { ...req.params, category_id: event_category_id, package_id }
  temp.currentUser = user.data

  temp.body = {...req.body, ...person.data, ...address.data }
  await registrationController.joinEvent(temp, res)
}

const setManualSprintParams = (submission) => {
  const sprint = new Sprint({
    ...submission,
    started_at: submission.run_date,
    ended_at: submission.run_date,
    type: 'manual_upload',
    activity_type: submission.activity_type
  })

  const manualSprint = new ManualSprint({
    sprint_submission_id: submission.id,
    sprint_id: sprint.id
  })

  let errors = [...manualSprint.error, ...sprint.error]

  if(errors.length > 0) return { error: errors, status: 422 }

  delete sprint.error;
  delete manualSprint.error;
  return { sprint, manualSprint }
}
