
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')
const responseMsg = require('../helper/response')
const EmailService = require('../services/emailService');
const emailService = new EmailService();

exports.createSprint = async (req, res) => {
  const sprint = new Sprint({...req.body, ...{ user_id: req.currentUser.id } })
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })
  const sprintRes = await activityService.createSprint(sprint)
  if(sprintRes.error) return res.status(sprintRes.error.status).send(sprintRes)
  res.status(200).send(sprintRes)
}

exports.joinEvent = async (req, res) => {
  if(!req.body.event_id) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })

  const joinRes = await activityService.joinEvent(req.currentUser, req.body)
  if(joinRes.error) return joinRes;

  let mail = { // monkey patch
    receiver: req.currentUser.email,
    subject: 'Complete Event Registration',
    text_body: `Please follow the steps:
    1: Pay through gcash send to 09123456789`
  }
  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return emailRes;

  res.status(200).send(joinRes)
}