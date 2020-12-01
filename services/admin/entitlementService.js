const responseMsg = require('../../helper/response');
const helperService = require('../helperService')
const imageService = require('../imageService')
const helper = require('../../helper')

exports.createPackage = async (package, rewards, attributes, images) => {
  const packageRes = await helperService.singleInsert('event_package', package);
  if(packageRes.error) return onPackageError(package.id, images, packageRes)

  if(rewards.length > 0){
    const rewardRes = await helperService.insert('event_reward', rewards);
    if(rewardRes.error) return onPackageError(package.id, images, rewardRes)
  
    const attrRes = await helperService.insert('reward_attribute', attributes);
    if(attrRes.error) return onPackageError(package.id, images, attrRes)
  
    const imageRes = await helperService.insert('image', images);
    if(imageRes.error) return onPackageError(package.id, images, imageRes)
  }

  return responseMsg().EVENT_PACKAGE_CREATED_SUCCESSFULLY
}

exports.createPackageReward = async ( reward, attributes, images) => {
  const rewardRes = await helperService.singleInsert('event_reward', reward);
  if(rewardRes.error) return onRewardError(reward.id, images, rewardRes)

  const attrRes = await helperService.insert('reward_attribute', attributes);
  if(attrRes.error) return onRewardError(reward.id, images, attrRes)

  const imageRes = await helperService.insert('image', images);
  if(imageRes.error) return onRewardError(reward.id, images, imageRes)

  return responseMsg().EVENT_REWARD_CREATED_SUCCESSFULLY
}

const onPackageError = async (packageId, images, error) => {
  await helperService.delete('event_package', packageId);
  const ids = helper.extractValue(images, 'id');
  const multiOr = helper.setMultipleOrQuery('primary_ref_id', ids)
  await helperService.deleteByQuery('image', `WHERE (${multiOr}) AND type = 'reward'`)
  await imageService.multiDelete(images)
  return error
}

const onRewardError = async (rewardId, images, error) => {
  await helperService.delete('event_reward', rewardId);
  await helperService.deleteByQuery('image', `WHERE primary_ref_id = ? AND type = 'reward'`, [rewardId])
  await imageService.multiDelete(images)
  return error
}
