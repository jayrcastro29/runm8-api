const responseMsg = require('../../helper/response')
const helperService = require('../helperService')
const helper = require('../../helper')

exports.createPackage = async (package, rewards, images, attributes) => {
  const categoryRes = await helperService.singleInsert('event_package', package);
  if(categoryRes.error) return onErrorDelete(package.id, rewards, categoryRes);

  const rewardRes = await helperService.insert('event_reward', rewards);
  if(rewardRes.error) return onErrorDelete(package.id, rewards, rewardRes)

  if(attributes.length > 0){
    const attrRes = await helperService.insert('reward_attribute', attributes);
    if(attrRes.error) return onErrorDelete(package.id, rewards, attrRes)
  }

  if(images.length > 0){
    const imageRes = await helperService.insert('image_relation', images);
    if(imageRes.error) return onErrorDelete(package.id, rewards, imageRes)
  }

  return responseMsg().EVENT_PACKAGE_CREATED_SUCCESSFUL
}

const onErrorDelete = async (packageId, rewards, error) => {
  await helperService.delete('event_package', packageId);
  const rewardIds = helper.extractValue(rewards, 'id')
  const multiOr = helper.setMultipleOrQuery('primary_ref_id', rewardIds)
  const query = `WHERE (${multiOr}) AND type = 'reward'`
  await helperService.deleteByQuery('image_relation', query, [], packageId);
  return error;
}
