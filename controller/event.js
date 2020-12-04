const eventService = require('../services/eventService')
const adminEventService = require('../services/admin/eventService')
const helper = require('../helper')
const eventRegService = require('../services/eventRegService')

exports.getEvents = async (req, res) => {
  let { active, status } = req.query
  const filters = {
    active: req.currentUser.role === 'admin' ? active || null : 1,
    status: status ? status.toLowerCase() : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const eventRes = await eventService.getEvents(req.currentUser.id, limit, offset, filters)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEventDetail = async (req, res) => {
  const eventRes = await eventService.getEventDetail(req.currentUser.id, req.params.id)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEventEntitlements = async (req, res) => {
  const eventRes = await eventService.getEventEntitlements(req.params.id)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEventParticipants = async (req, res) => {
  const event = await adminEventService.getEventById(req.params.id)
  if(event.error) return res.status(event.error.status).send(event)

  let { limit, offset } = helper.limitPage(req.query.limit, req.query.page)
  const participants = await eventRegService.getEventParticipants(req.currentUser.id, req.params.id, limit, offset);
  if(participants.error) return res.status(participants.error.status).send(participants)
  res.status(participants.status).send(participants)
}

exports.searchEventParticipants = async (req, res) => {
  const event = await adminEventService.getEventById(req.params.id)
  if(event.error) return res.status(event.error.status).send(event)
  
  let { limit, offset } = helper.limitPage(req.query.limit, req.query.page)
  const participants = await eventRegService.searchEventParticipants(req.currentUser.id, req.params.id, limit, offset, req.query.keyword);
  if(participants.error) return res.status(participants.error.status).send(participants)
  res.status(participants.status).send(participants)
}
