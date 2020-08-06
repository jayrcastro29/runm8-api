const Event = require('../../model/event')
const eventService = require('../../services/eventService')

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  if(event.error.length > 0) return res.status(422).send({ error: event.error, status: 422 })

  const eventRes = await eventService.createEvent(event)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(200).send(eventRes)
}
