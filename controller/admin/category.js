const pool = require('../../config/db')
const Category = require('../../model/category')
const eventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const helperService = require('../../services/helperService')
const ImageRelation = require('../../model/image_relation')
const categoryService = require('../../services/admin/categoryService')
const responseMsg = require('../../helper/response')

exports.addEventCategory = async (req, res) => {
  let { event_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const category = await validateCategory({...req.body, event_id })
  if(category.error) return res.status(422).send({ ...category, status: 422 })

  const imageRel = await validateCategoryImage({...req.body, ...category })
  if(imageRel.error) return res.status(imageRel.status).send(imageRel)

  const categoryRes = await categoryService.createCategory(category, imageRel)
  if(categoryRes.error) return res.status(categoryRes.error.status).send(categoryRes)
  res.send(categoryRes)
}

const validateCategory = async (params) => {
  const query = `WHERE event_id = ? AND distance = ?`
  const isUnique = await helperService.getByQuery('event_category', query, [params.event_id, params.distance])
  if(isUnique.error && isUnique.status === 500) return isUnique
  if(isUnique.data) return { error: responseMsg('distance').DUPLICATE_VALUE_ERROR }

  const category = new Category(params)
  if(category.error.length > 0) return { error: category.error }

  delete category.error;
  return category
}

const validateCategoryImage = async (params) => {
  let { image_id, id, event_id } = params
  if(!image_id) return { error: responseMsg('image_id').FIELD_REQUIRE, status: 422 }
  const imgValidation = await imageService.validateImage([image_id], 'badge', true)
  if(imgValidation.error) return imgValidation

  const imageRel = new ImageRelation({ image_id, primary_ref_id: id, secondary_ref_id: event_id })
  if(imageRel.error.length > 0) return { error: imageRel.error, status: 422 }

  delete imageRel.error
  return imageRel
}
