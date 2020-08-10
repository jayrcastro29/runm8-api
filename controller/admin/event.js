const Event = require('../../model/event')
const eventService = require('../../services/eventService')
const RewardList = require('../../model/reward_list')

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  const rewards = new RewardList({...req.body, ...{ event_id: event.id } })
  const errors = [...event.error, ...rewards.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const eventRes = await eventService.createEvent(event, rewards)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(200).send(eventRes)
}
