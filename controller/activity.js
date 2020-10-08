
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')
const EmailService = require('../services/emailService');
const emailService = new EmailService();
const EventRegistration = require('../model/event_registration');
const Participant = require('../model/participant');
const Race = require('../model/race');
const helper = require('../helper')

exports.createSprint = async (req, res) => {
  const sprint = new Sprint({...req.body, ...{ user_id: req.currentUser.id } })
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })
  const sprintRes = await activityService.createSprint(sprint)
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
  const eventReg = new EventRegistration({...req.params, ...{ user_id: req.currentUser.id } })
  const participant = new Participant({...req.body, ...{ event_registration_id: eventReg.id } })
  const race = new Race({ event_registration_id: eventReg.id })
  const errors = [...eventReg.error, ...participant.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const joinRes = await activityService.joinEvent(eventReg, participant, race, req.body.rewards)
  if(joinRes.error) return res.status(joinRes.error.status).send(joinRes);

  if(joinRes.status === 202){
    let mail = { // monkey patch
      receiver: req.currentUser.email,
      subject: 'Complete Event Registration',
      text_body: `Please follow the steps:
      1: Pay through gcash send to 09123456789`
    }
    const emailRes = await emailService.sendEmail(mail)
    if(emailRes.error) return res.status(emailRes.error.status).send(joinRes);
  }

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
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await activityService.getEventSprints(req.currentUser.id, req.params.id, limit, offset)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}
