const Category = require('../../model/category')
const eventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const ImageRelation = require('../../model/image_relation')
const categoryService = require('../../services/admin/categoryService')

exports.addEventCategory = async (req, res) => {
  let { event_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const category = new Category({...req.body, event_id })
  if(category.error.length > 0) return res.status(422).send({ error: category.error, status: 422 });

  const imgValidation = await imageService.validateImage([req.body.image_id], 'badge', true)
  if(imgValidation.error) return res.status(imgValidation.status).send(imgValidation)

  const imageRel = new ImageRelation({...req.body, primary_ref_id: category.id, secondary_ref_id: event_id })
  if(imageRel.error.length > 0) return res.status(422).send({ error: imageRel.error, status: 422 });

  const categoryRes = await categoryService.createCategory(category, imageRel)
  if(categoryRes.error) return res.status(categoryRes.error.status).send(categoryRes)
  res.send(categoryRes)
}
