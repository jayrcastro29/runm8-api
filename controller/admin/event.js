const Event = require('../../model/event')
const eventService = require('../../services/eventService')
const CategoryList = require('../../model/category_list')
const PackageList = require('../../model/package_list')

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  const packages = new PackageList({...req.body, ...{ event_id: event.id } })
  const category = new CategoryList({...req.body, ...{ event_id: event.id }})
  const errors = [...event.error, ...packages.error, ...category.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const eventRes = await eventService.createEvent(event, packages, category)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEvents = async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const page = parseInt(req.query.page) || 1;
  const offset = limit * (page - 1)
  const filters = {
    active: req.query.active || null,
    reg_start_date: req.query.reg_start_date,
    reg_end_date: req.query.reg_end_date,
    start_date: req.query.start_date,
    end_date: req.query.end_date
  }

  const eventRes = await eventService.getEvents(req.currentUser.id, limit, offset, filters)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

