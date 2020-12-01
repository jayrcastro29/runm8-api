const entitlementService = require('../../services/admin/entitlementService')
const adminEventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const helperService = require('../../services/helperService')
const ImageFile = require('../../model/image_file')
const Image = require('../../model/image')
const Reward = require('../../model/reward')
const Attribute = require('../../model/attribute')
const Package = require('../../model/package')
const pool = require('../../config/db')
const responseMsg = require('../../helper/response')

exports.createEventPackage = async (req, res) => {
  const event = await adminEventService.getEventById(req.params.id);
  if(event.error) return res.status(event.error.status).send(event);

  const package = new Package({ ...req.body, ...{ event_id: event.data.id } })
  if(package.error.length > 0) return res.status(422).send({ error: package.error, status: 422 });
  delete package.error;

  const packages = await checkPackageNameDuplicate(package.event_id, package.name);
  if(packages.data.length > 0 ) return res.status(422).send({ error: responseMsg('name').DUPLICATE_VALUE_ERROR })
  if(packages.error) return res.status(packages.status).send(packages);

  const { rewards, attributes, imageFiles, error } = setReward(package, req.body.rewards)
  if(error.length > 0) return res.status(422).send({ error, status: 422 });
 
  const rewardImages = await setRewardImages(event.data.id, imageFiles);
  if(rewardImages.error && rewardImages.error.length > 0) return res.status(422).send({ error: rewardImages.error, status: 422 });
  delete rewardImages.error

  const packageRes = await entitlementService.createPackage(package, rewards, attributes, rewardImages.data);
  if(packageRes.error) return res.status(packageRes.error.status).send(packageRes);

  return res.status(packageRes.status).send(packageRes);
}

exports.createPackageReward = async (req, res) => {
  const package = await helperService.getByField('event_package', 'id', req.params.package_id)
  if(package.error) return res.status(package.error.status).send(package)

  const reward = new Reward({ name: req.body.name, event_id: req.params.id, event_package_id: package.data.id })
  const rewards = await checkRewardNameDuplicate(reward.event_package_id, reward. name);
  if(rewards.data.length > 0 ) return res.status(422).send({ error: responseMsg('name').DUPLICATE_VALUE_ERROR })
  if(rewards.error) return res.status(rewards.status).send(rewards);

  const rewardAttr = setRewardAttr(req.body.attributes, reward.id)
  const imageFiles = setRewardImageFile(req.body.images, reward.id)
  const rewardImages = await setRewardImages(reward.event_id, imageFiles.data);

  const errors = [...reward.error, ...rewardAttr.error, ...rewardImages.error]
  if(errors.length > 0) return res.status(422).send({ error: { error: errors, status: 422 } })
  delete reward.error;
  delete rewardAttr.error;

  const rewardRes = await entitlementService.createPackageReward(reward, rewardAttr.data, rewardImages.data);
  if(rewardRes.error) return res.status(rewardRes.error.status).send(rewardRes)
  return res.status(rewardRes.status).send(rewardRes)
}

const setReward = (package, rewardParams = [], rewards = [], attributes = [], imageFiles = [], errors = []) => {
  if(rewardParams.length === 0) return { rewards, attributes, imageFiles, error: errors };
  const tempReward = new Reward({ 
    event_id: package.event_id,
    event_package_id: package.id,
    ...rewardParams[0]
  })
  const tempAttrs = setRewardAttr(rewardParams[0].attributes, tempReward.id)
  const tempRewardImg = setRewardImageFile(rewardParams[0].images, tempReward.id)

  errors = [...errors, ...tempAttrs.error, ...tempReward.error, ...tempRewardImg.error]
  attributes = [...attributes, ...tempAttrs.data] // merge attributes from different rewards
  imageFiles = [...imageFiles, ...tempRewardImg.data]
  delete tempReward.error;
  rewards.push(tempReward)
 
  rewardParams.shift();
  return setReward(package, rewardParams, rewards, attributes, imageFiles, errors)
}

const setRewardAttr = (attributes = [], rewardId, tempAttrs = [], error = [] ) => {
  if(!attributes || attributes.length === 0) return { data: tempAttrs, error };

  const tempAttr = new Attribute({
    event_reward_id: rewardId,
    ...attributes[0]
  })

  error = [...error, ...tempAttr.error]
  delete tempAttr.error
  tempAttrs.push(tempAttr)

  attributes.shift()
  return setRewardAttr(attributes, rewardId, tempAttrs, error)
}

const setRewardImageFile = (images = [], rewardId, imageFiles = [], error = []) => {
  if(!images || images.length === 0) return { data: imageFiles, error };

  const tempImg = new ImageFile({ path: 'event_reward', ...images[0] })
  error = [...error, ...tempImg.error]

  delete tempImg.error
  tempImg.reward_id = rewardId;
  imageFiles.push(tempImg)

  images.shift()
  return setRewardImageFile(images, rewardId, imageFiles, error)
}

const setRewardImages = async (eventId, imageList = [], images = [], error = []) => {
  if(imageList.length === 0 ) return { data: images, error }

  let currentImage = imageList[0]
  const imageRes = await imageService.upload(currentImage);
  if(imageRes.error && imageRes.error.length > 0){
    await imageService.multiDelete(images)
    return imageRes;
  }

  const temp = new Image(imageRes, currentImage.reward_id, eventId, 'reward')
  error = [...error, ...temp.error]
  delete temp.error
  images.push(temp)
  imageList.shift()
  return await setRewardImages(eventId, imageList, images, error)
}

const checkPackageNameDuplicate = async (eventId, packageName) => {
  try {
    const query = `SELECT id FROM event_package WHERE event_id = ? AND name = ?`;
    const data = await pool.query(query, [eventId, packageName])
    return { data, status: 200 }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}

const checkRewardNameDuplicate = async (packageId, rewardName) => {
  try {
    const query = `SELECT id FROM event_reward WHERE event_package_id = ? AND name = ?`;
    const data = await pool.query(query, [packageId, rewardName])
    return { data, status: 200 }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}
