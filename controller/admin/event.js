const Event = require('../../model/event')
const eventService = require('../../services/eventService')
const CategoryList = require('../../model/category_list')
const PackageList = require('../../model/package_list')
const ImageList = require('../../model/image_list')
const helper = require('../../helper')

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  const images = new ImageList(req.body.images, event.id, 'event')
  const packages = new PackageList(req.body.packages, event.id )
  const category = new CategoryList(req.body.categories, event.id )
  const errors = [...event.error, ...packages.error, ...category.error, ...images.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const eventRes = await eventService.saveEvent(event, packages, category, images)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEvents = async (req, res) => {
  const filters = {
    active: req.query.active || null,
    status: req.query.status || null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const eventRes = await eventService.getEvents(req.currentUser.id, limit, offset, filters)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEventDetail = async (req, res) => {
  const eventRes = await eventService.getEventDetail(req.params.id)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}
