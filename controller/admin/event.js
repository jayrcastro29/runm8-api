const Event = require('../../model/event')
const eventService = require('../../services/admin/eventService')
const ImageFileList = require('../../model/image_file_list')
const PackageList = require('../../model/package_list')
const ImageList = require('../../model/image_list')
const RewardList = require('../../model/reward_list')
const AttributeList = require('../../model/attribute_list')
var merge = require('lodash.merge');

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  const imageData = new ImageFileList(req.body.images, 'event')
  const errors = [...event.error, ...imageData.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  // const images = new ImageList(req.body.images, event.id, null, 'event', 'required')
  // const packages = new PackageList({ list: merge([], req.body.packages), event_id: event.id })
  // const rewardAttr = getRewardList( merge([], packages.list), req.body.packages)
  // const category = new CategoryList({ categories: req.body.categories, event_id: event.id })
  // const errors = [...event.error, ...packages.error, ...category.error, ...images.error, ...rewardAttr.error]
  // if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const eventRes = await eventService.saveEvent(event, imageData.list)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.activateUserRegistration = async (req, res) => {
  const activation = await eventService.activateUserRegistration(req.params.registration_number);
  if(activation.error) return res.status(activation.error.status).send(activation)
  res.status(activation.status).send(activation)
}

const getRewardList = (packages, origPackages, rewards = [], attributes = [], images = [], error = []) => {
  if(packages.length === 0) return { rewards, attributes, images, error };

  let tempReward = new RewardList( merge({}, { ...origPackages[0], ...packages[0] }) )
  let tempAttributes = getAttributeList(merge([], tempReward.list), merge([], origPackages[0].rewards) )
  let tempImages = getImagesList(merge([], tempReward.list), merge([], origPackages[0].rewards) )

  error = [...error, ...tempReward.error, ...tempAttributes.error, ...tempImages.error]
  delete tempAttributes.error
  delete tempReward.error
  delete tempImages.error

  rewards = [...rewards, ...tempReward.list]
  attributes = [...attributes, ...tempAttributes.list]
  images = [...images, ...tempImages.list]

  packages.shift()
  origPackages.shift()
  return getRewardList(packages, origPackages, rewards, attributes, images, error)
}

const getImagesList = (rewards, origRewards, img = [], error = []) => {
  if(rewards.length === 0){
    return { list: img, error };
  }
  let tempImages = new ImageList(origRewards[0].images, rewards[0].id, rewards[0].event_id, 'reward')
  error = [...error, ...tempImages.error]
  delete tempImages.error

  img = [...img, ...tempImages.list]
  rewards.shift()
  origRewards.shift()

  return getImagesList(rewards, origRewards, img, error)
}

const getAttributeList = (rewards, origRewards, attr = [], error = []) => {
  if(rewards.length === 0){
    return { list: attr, error };
  } 

  let tempAttributes = new AttributeList({ ...rewards[0], ...origRewards[0] })
  error = [...error, ...tempAttributes.error]
  delete tempAttributes.error

  attr = [...attr, ...tempAttributes.list]
  rewards.shift()
  origRewards.shift()

  return getAttributeList(rewards, origRewards, attr, error)
}
