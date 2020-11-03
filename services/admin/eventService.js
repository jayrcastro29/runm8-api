const pool = require('../../config/db');
const responseMsg = require('../../helper/response')
const helperService = require('../helperService')

exports.saveEvent = async (event, packages, categories, images, rewardAttr) => {
  const eventRes = await createEvent(event, packages.list)
  if(eventRes.error) return await deleteEventOnError(event.id, eventRes)

  const categoryRes = await helperService.insert('event_category', categories.list)
  if(categoryRes.error) return await deleteEventOnError(event.id, categoryRes)

  const packagesRes = await helperService.insert('event_package', packages.list)
  if(packagesRes.error) return await deleteEventOnError(event.id, packagesRes)

  if(rewardAttr.rewards.length > 0) {
    const rewardRes = await helperService.insert('event_reward', rewardAttr.rewards)
    if(rewardRes.error) return await deleteEventOnError(event.id, rewardRes)
    
    const attrRes = await helperService.insert('reward_attribute', rewardAttr.attributes)
    if(attrRes.error) return await deleteEventOnError(event.id, attrRes)
  }

  const imagesRes = await helperService.insert('image', [...images.list, ...rewardAttr.images])
  if(imagesRes.error) return await deleteEventOnError(event.id, imagesRes)

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

const deleteEventOnError = async (id, error) => {
  const eventRes = await helperService.delete('event', id )
  if(eventRes.error) return eventRes;
  const imageRes = await helperService.deleteByQuery('image', `WHERE secondary_ref_id = ? AND (type = 'event' OR type = 'reward')`, [id] )
  if(imageRes.error) return imageRes;
  return error
}

const createEvent = async (event, packages) => {
  try {
    event.has_free_package = packages.find((package) => package.package_fee == 0) !== undefined ? 1 : 0
    delete event.error;
    return await pool.query('INSERT INTO event SET ?', event)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
