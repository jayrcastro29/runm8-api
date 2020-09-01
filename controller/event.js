const Event = require('../model/event')
const eventService = require('../services/eventService')
const CategoryList = require('../model/category_list')
const PackageList = require('../model/package_list')
const ImageList = require('../model/image_list')
const RewardList = require('../model/reward_list')
const AttributeList = require('../model/attribute_list')
var merge = require('lodash.merge');
const helper = require('../helper')

exports.createEvent = async (req, res) => {
  const event = new Event(req.body)
  const images = new ImageList(req.body.images, event.id, 'event')
  const packages = new PackageList({ list: merge([], req.body.packages), event_id: event.id })
  const rewardAttr = getRewardList( merge([], packages.list), req.body.packages)
  const category = new CategoryList(req.body.categories, event.id)
  const errors = [...event.error, ...packages.error, ...category.error, ...images.error, ...rewardAttr.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const eventRes = await eventService.saveEvent(event, packages, category, images, rewardAttr)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEvents = async (req, res) => {
  const filters = {
    active: req.query.active || null,
    status: req.query.status || null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const eventRes = await eventService.getEvents(req.currentUser.id, limit, offset, filters)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.getEventDetail = async (req, res) => {
  const eventRes = await eventService.getEventDetail(req.params.id)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

const getRewardList = (packages, origPackages, rewards = [], attributes = [], error = []) => {
  if(packages.length === 0) return { rewards, attributes, error };
  let tempReward = new RewardList( merge({}, { ...origPackages[0], ...packages[0] }) )
  let tempAttributes = getAttributeList(merge([], tempReward.list), origPackages[0].rewards)

  error = [...error, ...tempReward.error, ...tempAttributes.error]
  delete tempAttributes.error
  delete tempReward.error

  rewards = [...rewards, ...tempReward.list]
  attributes = [...attributes, ...tempAttributes.list]

  packages.shift()
  origPackages.shift()
  return getRewardList(packages, origPackages, rewards, attributes, error)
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