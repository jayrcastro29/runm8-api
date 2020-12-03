const responseMsg = require('../../helper/response')
const helperService = require('../helperService')

exports.createCategory = async (category, imageRel) => {
  delete category.error;
  delete imageRel.error;

  const categoryRes = await helperService.singleInsert('event_category', category);
  if(categoryRes.error) return categoryRes;
  const imageRelRes = await helperService.singleInsert('image_relation', imageRel);
  if(imageRelRes.error){
    await helperService.delete('event_category', category.id);
    await helperService.delete('image_relation', imageRel.image_id);
    return imageRelRes;
  }

  return responseMsg().EVENT_CATEGORY_CREATED_SUCCESSFUL
}
