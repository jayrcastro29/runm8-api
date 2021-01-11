const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const helper = require('../../helper')
const pool = require('../../config/db')

exports.createPackage = async (package, rewards, images, attributes) => {
  const categoryRes = await helperService.singleInsert('event_package', package);
  if(categoryRes.error) return onErrorDelete(package.id, rewards, package.event_id, categoryRes);

  const rewardRes = await helperService.insert('event_reward', rewards);
  if(rewardRes.error) return onErrorDelete(package.id, rewards, package.event_id, rewardRes)

  if(attributes.length > 0){
    const attrRes = await helperService.insert('reward_attribute', attributes);
    if(attrRes.error) return onErrorDelete(package.id, rewards, package.event_id, attrRes)
  }

  if(images.length > 0){
    const imageRes = await helperService.insert('image_relation', images);
    if(imageRes.error) return onErrorDelete(package.id, rewards, package.event_id, imageRes)
  }

  return responseMsg().EVENT_PACKAGE_CREATED_SUCCESSFUL
}

exports.getPackage = async (packageId) => {
  try{
    const data = await pool.query('SELECT * FROM event_package WHERE id = ?', [packageId])
    if(data.length === 0){
      let { message, status } = responseMsg('Event Package').ERROR_NOT_FOUND
      return { error: message, status }
    }
    return { status: 200, data: data[0] }
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.deletePackage = async (packageId, eventId) => {
  const rewards = await getPackageRewards(packageId);
  if(rewards.error) return rewards

  const delRes = await helperService.deleteByQuery('event_package', 'WHERE id = ?', [packageId])
  if(delRes.error) return { error: delRes.error.message, status: delRes.error.status }

  const rewardIds = helper.extractValue(rewards.data, 'id')
  const multiOr = helper.setMultipleOrQuery('primary_ref_id', rewardIds)
  const query = `WHERE (${multiOr}) AND secondary_ref_id = ?`
  const deleteRes = await helperService.deleteByQuery('image_relation', query, [eventId]);
  if(deleteRes.error) return { error: deleteRes.error.message, status: deleteRes.error.status }

  return { status: 200 }
}

const getPackageRewards = async (packageId) => {
  try {
    const data = await pool.query('SELECT * FROM event_reward WHERE event_package_id = ?', [packageId])
    return { status: 200, data }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

const onErrorDelete = async (packageId, rewards, eventId, error) => {
  await helperService.delete('event_package', packageId);
  const rewardIds = helper.extractValue(rewards, 'id')
  const multiOr = helper.setMultipleOrQuery('primary_ref_id', rewardIds)
  const query = `WHERE (${multiOr}) AND secondary_ref_id = ?`
  await helperService.deleteByQuery('image_relation', query, [eventId]);
  return error;
}
