
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')

exports.createSprint = async (req, res) => {
  const sprint = new Sprint({...req.body, ...{ user_id: req.currentUser.id } })
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })
  const sprintRes = await activityService.createSprint(sprint)
  if(sprintRes.error) return res.status(sprintRes.error.status).send(sprintRes)
  res.status(200).send(sprintRes)
}
