const entitlementService = require('../../services/admin/entitlementService')
const adminEventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const ImageFile = require('../../model/image_file')
const Image = require('../../model/image')
const Reward = require('../../model/reward')
const Attribute = require('../../model/attribute')
const Package = require('../../model/package')

exports.createEventPackage = async (req, res) => {
  const event = await adminEventService.getEventById(req.params.id);
  if(event.error) return res.status(event.error.status).send(event);

  const package = new Package({ ...req.body, ...{ event_id: event.data.id } })
  if(package.error.length > 0) return res.status(422).send({ error: package.error, status: 422 });
  delete package.error;

  const { rewards, attributes, imageFiles, error } = setReward(package, req.body.rewards)
  if(error.length > 0) return res.status(422).send({ error, status: 422 });
 
  const rewardImages = await setRewardImages(event.data.id, imageFiles);
  if(rewardImages.error && rewardImages.error.length > 0) return res.status(422).send({ error: rewardImages.error, status: 422 });
  delete rewardImages.error

  const packageRes = await entitlementService.createPackage(package, rewards, attributes, rewardImages.data);
  if(packageRes.error) return res.status(packageRes.error.status).send(packageRes);

  return res.status(packageRes.status).send(packageRes);
}

const setReward = (package, rewardParams, rewards = [], attributes = [], imageFiles = [], errors = []) => {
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

const setRewardAttr = (attributes, rewardId, tempAttrs = [], error = [] ) => {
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

const setRewardImageFile = (images, rewardId, imageFiles = [], error = []) => {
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
