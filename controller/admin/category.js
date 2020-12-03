const Category = require('../../model/category')
const eventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const ImageRelation = require('../../model/image_relation')
const helper = require('../../helper')

exports.addEventCategory = async (req, res) => {
  const event = await eventService.getEventById(req.params.event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const category = new Category
  res.send(event)
}
