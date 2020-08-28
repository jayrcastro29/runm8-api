
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')
const EmailService = require('../services/emailService');
const emailService = new EmailService();
const EventRegistration = require('../model/event_registration');

exports.createSprint = async (req, res) => {
  const sprint = new Sprint({...req.body, ...{ user_id: req.currentUser.id } })
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })
  const sprintRes = await activityService.createSprint(sprint)
  if(sprintRes.error) return res.status(sprintRes.error.status).send(sprintRes)
  res.status(sprintRes.status).send(sprintRes)
}

exports.joinEvent = async (req, res) => {
  const participate = new EventRegistration({...req.params, ...{ user_id: req.currentUser.id } })
  if(participate.error.length > 0) return res.status(422).send({ error: participate.error, status: 422 })

  const joinRes = await activityService.joinEvent(participate)
  if(joinRes.error) return res.status(joinRes.error.status).send(joinRes);

  if(joinRes.status === 200){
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