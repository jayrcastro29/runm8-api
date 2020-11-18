const pool = require('../../config/db');
const responseMsg = require('../../helper/response');
const imageService = require('../imageService')
const helperService = require('../helperService')
const Category = require('../../model/category');

exports.saveCategory = async (eventId, distance, imageFile) => {
  const imageRes = await imageService.upload(imageFile)
  if(imageRes.error) return imageRes

  const category = new Category({ distance, badge_url: imageRes.src }, eventId)
  if(category.error.length > 0){
    await imageService.delete(imageRes.key)
    return { error: category.error, ...{ status: 500 } }
  }
  delete category.error
  const res = await helperService.singleInsert('event_category', category);
  if(res.error){
    await imageService.delete(imageRes.key)
    return {error: res.error, ...{ status: 500 } }
  }

  return responseMsg().EVENT_CATEGORY_CREATED_SUCCESSFULLY
}

exports.getCategoriesByEventId = async (eventId) => {
  const categoryFields = ['id', 'event_id', 'distance', 'badge_url as src']
  const categoryQuery = 'WHERE event_id = ? ORDER BY distance DESC'
  return await helperService.getAllFromTable(categoryFields, 'event_category', categoryQuery, [eventId])
}
