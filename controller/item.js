
const ItemReward = require('../model/item_reward')
const ImageRelation = require('../model/image_relation')
const helperService = require('../services/helperService')
const itemService = require('../services/itemService')
const responseMsg = require('../helper/response')
const helper = require('../helper')
const imageService = require('../services/imageService')

exports.createItem = async (req, res) => {
  const item = new ItemReward(req.body)
  const image = new ImageRelation({...req.body, primary_ref_id: item.id })

  const errors = [...item.error, ...image.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const validate = await imageService.validateImage([image.image_id], 'item', true)
  if(validate.error) return res.status(validate.status).send(validate)

  delete item.error;
  delete image.error;

  const imageRes = await helperService.singleInsert('image_relation', image)
  if(imageRes.error) return res.status(imageRes.error.status).send(imageRes);

  const itemRes = await helperService.singleInsert('item_reward', item)
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  res.status(200).send(responseMsg().ITEM_REWARD_CREATED_SUCCESSFULLY)
}

exports.deleteItem = async (req, res) => {
  const itemRes = await helperService.getByField('item_reward', 'id', req.params.id, 'Item reward')
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  const delRes = await helperService.delete('item_reward', req.params.id)
  if(delRes.error) return res.status(delRes.error.status).send(delRes);

  const deleteImg = await helperService.deleteByQuery('image_relation', `WHERE primary_ref_id = ? AND type = 'item'`, [req.params.id])
  if(deleteImg.error) return res.status(deleteImg.error.status).send(deleteImg);

  res.status(200).send(responseMsg().ITEM_REWARD_DELETED_SUCCESSFULLY)
}

exports.getItemRewards = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const itemRes = await itemService.getItemRewards(limit, offset)
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  res.status(itemRes.status).send(itemRes)
}

exports.getItemReward = async (req, res) => {
  const itemRes = await itemService.getItemRewardById(req.params.id)
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);
  res.status(itemRes.status).send(itemRes)
}

exports.purchaseItem = async (req, res) => {
  let quantity = req.query.quantity || 1
  const purchaseRes = await itemService.purchaseItem(req.currentUser.id, req.params.id, quantity)
  if(purchaseRes.error) return res.status(purchaseRes.error.status).send(purchaseRes);

  res.status(purchaseRes.status).send(purchaseRes)
}
