const pool = require('../../config/db')
const Package = require('../../model/package')
const eventService = require('../../services/admin/eventService')
const entitlementService = require('../../services/admin/entitlementService')
const imageService = require('../../services/imageService')
const helperService = require('../../services/helperService')
const ImageRelation = require('../../model/image_relation')
const Reward = require('../../model/reward')
const Attribute = require('../../model/attribute')
const responseMsg = require('../../helper/response')

exports.addEventPackage = async (req, res) => {
  let { event_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)
  
  const package = await validatePackage({...req.body, event_id })
  if(package.error) return res.status(422).send({ ...package, status: 422 })

  const img = await validateRewardImages(req.body.rewards);
  if(img.error) return res.status(img.status).send(img)

  const data = setPackageRewards(req.body.rewards, package)
  if(data.error.length > 0) return res.status(422).send({ error: data.error, status: 422 })

  let {images, attributes, rewards } = data;
  const response = await entitlementService.createPackage( package, rewards, images, attributes )
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.deleteEventPackage = async (req, res) => {
  let { event_id, package_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const package = await entitlementService.getPackage(package_id)
  if(package.error) return res.status(package.status).send(package)

  const deleteRes = await entitlementService.deletePackage(package_id, event_id)
  res.status(deleteRes.status).send(deleteRes)
}

const setPackageRewards = (origRewards = [], package, newRewards = [], newImages = [],  newAttrs = [], error = []) => {
  if(origRewards.length === 0) return { rewards: newRewards, images: newImages, attributes: newAttrs, error };
  let currentReward = origRewards[0];
  const tempReward = new Reward({
    ...currentReward,
    event_package_id: package.id,
    event_id: package.event_id
  })

  const tempImages = setRewardImages(currentReward.images, tempReward)
  const tempAttrs = setRewardAttr(currentReward.attributes, tempReward);

  error = [...error, ...tempReward.error, ...tempImages.error, ...tempAttrs.error]
  delete tempReward.error;
  delete tempImages.error;
  delete tempAttrs.error;
  newRewards.push(tempReward);
  newImages = [...newImages, ...tempImages.data]
  newAttrs = [...newAttrs, ...tempAttrs.data]
  origRewards.shift();
  return setPackageRewards(origRewards, package, newRewards, newImages, newAttrs, error)
}

const setRewardImages = (images = [], reward, newImages = [], error = []) => {
  if(images.length === 0) return { data: newImages, error };
  let currentImg = images[0];
  const tempImg = new ImageRelation({
    image_id: currentImg.id,
    primary_ref_id: reward.id,
    secondary_ref_id: reward.event_id
  })

  error = [...error, ...tempImg.error]
  delete tempImg.error
  newImages.push(tempImg)

  images.shift();
  return setRewardImages(images, reward, newImages, error)
}

const setRewardAttr = (attrs = [], reward, newAttrs = [], error = []) => {
  if(attrs.length === 0) return { data: newAttrs, error };
  let currentAttr = attrs[0];
  const tempAttr = new Attribute({
    event_reward_id: reward.id,
    name: currentAttr.name,
    options: currentAttr.options
  })

  error = [...error, ...tempAttr.error]
  delete tempAttr.error
  newAttrs.push(tempAttr)

  attrs.shift();
  return setRewardAttr(attrs, reward, newAttrs, error)
}

const validateRewardImages = async (reward = []) => {
  let images = []
  if(!reward || reward.length === 0) return { error: responseMsg('package.rewards').FIELD_REQUIRE, status: 422 }
  reward.map((reward) => {
    if(reward.images && reward.images.length > 0){
      reward.images.map((img) => {
        images.push(img.id)
      })
    }
  })
  return await imageService.validateImage(images, 'reward', true)
}

const validatePackage = async (params) => {
  const query = `WHERE event_id = ? AND name = ?`
  const isUnique = await helperService.getByQuery('event_package', query, [params.event_id, params.name])
  if(isUnique.error && isUnique.status === 500) return isUnique
  if(isUnique.data) return { error: responseMsg('name').DUPLICATE_VALUE_ERROR }
  const package = new Package(params)
  if(package.error.length > 0) return { error: package.error }

  delete package.error;
  return package
}
