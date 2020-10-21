
const ItemReward = require('../model/item_reward')
const helperService = require('../services/helperService')
const itemService = require('../services/itemService')
const responseMsg = require('../helper/response')
const helper = require('../helper')

exports.createItem = async (req, res) => {
  const item = new ItemReward(req.body)
  if(item.error.length > 0) return res.status(422).send({ error: item.error, status: 422 })

  delete item.error;
  const itemRes = await helperService.singleInsert('item_reward', item)
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  res.status(200).send(responseMsg().ITEM_REWARD_CREATED_SUCCESSFULLY)
}

exports.deleteItem = async (req, res) => {
  const itemRes = await helperService.getByField('item_reward', 'id', req.params.id, 'Item reward')
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  const delRes = await helperService.delete('item_reward', req.params.id)
  if(delRes.error) return res.status(delRes.error.status).send(delRes);

  res.status(200).send(responseMsg().ITEM_REWARD_DELETED_SUCCESSFULLY)
}

exports.getItemRewards = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const itemRes = await itemService.getItemRewards(limit, offset)
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);

  res.status(itemRes.status).send(itemRes)
}

exports.getItemReward = async (req, res) => {
  const itemRes = await helperService.getByField('item_reward', 'id', req.params.id, 'Item reward')
  if(itemRes.error) return res.status(itemRes.error.status).send(itemRes);
  res.status(itemRes.status).send(itemRes)
}

exports.purchaseItem = async (req, res) => {
  let quantity = req.query.quantity || 1
  const purchaseRes = await itemService.purchaseItem(req.currentUser.id, req.params.id, quantity)
  if(purchaseRes.error) return res.status(purchaseRes.error.status).send(purchaseRes);

  res.status(purchaseRes.status).send(purchaseRes)
}
