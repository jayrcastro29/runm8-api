const responseMsg = require('../../helper/response');
const helperService = require('../helperService')

exports.createPackage = async (package, rewards, attributes, images) => {
  const packageRes = await helperService.singleInsert('event_package', package);
  if(packageRes.error) return onPackageError(package.id, packageRes)

  const rewardRes = await helperService.insert('event_reward', rewards);
  if(rewardRes.error) return onPackageError(package.id, rewardRes)

  const attrRes = await helperService.insert('reward_attribute', attributes);
  if(attrRes.error) return onPackageError(package.id, attrRes)

  const imageRes = await helperService.insert('image', images);
  if(imageRes.error) return onPackageError(package.id, imageRes)

  return responseMsg().EVENT_PACKAGE_CREATED_SUCCESSFULLY
}

const onPackageError = async (packageId, error) => {
  await helperService.delete('event_package', packageId);
  return error
}
