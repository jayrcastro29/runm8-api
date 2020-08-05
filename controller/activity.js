
const Sprint = require('../model/sprint')
const activityService = require('../services/activityService')

exports.createSprint = async (req, res) => {
  const sprint = new Sprint(req.body)
  if(sprint.error.length > 0) return res.status(400).send({ error: sprint.error })
  const sprintRes = await activityService.createSprint(sprint)
  if(sprintRes.error) return res.status(sprintRes.status).send({ error: sprintRes.error })
  res.status(200).send(sprintRes)
}
