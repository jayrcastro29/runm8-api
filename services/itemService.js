const pool = require('../config/db');
const helperService = require('./helperService')
const voucherService = require('./voucherService')
const pointService = require('./pointService')
const responseMsg = require('../helper/response')

exports.getItemRewards = async (limit, offset) => {
	try {
    const query = `SELECT it.*, i.src as image_url FROM item_reward it
                  LEFT JOIN image_relation ir ON it.id = ir.primary_ref_id
                  LEFT JOIN image i ON i.id = ir.image_id AND i.type = 'item'
                  ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [limit, offset])
    return { data, count: data.length, status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getItemRewardById = async (itemId) => {
  try {
    const query = `SELECT it.*, i.src as image_url FROM item_reward it
                  LEFT JOIN image_relation ir ON it.id = ir.primary_ref_id
                  LEFT JOIN image i ON i.id = ir.image_id AND i.type = 'item'
                  WHERE it.id = ?`
    const data = await pool.query(query, [itemId])
    if(data.length == 0) return { error: responseMsg('Item reward').NOT_EXIST }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.purchaseItem = async (authUserId, itemId, quantity) => {
  const points = await pointService.getUserPoints(authUserId)
  if(points.error) return points

  const item = await helperService.getByField('item_reward', 'id', itemId)
  if(item.error) return item;

  let { available_quantity, cost } = item.data;
  let pointCost = cost * quantity;

  if(pointCost > points.data.remaining_points) return { error: responseMsg().INSUFFICIENT_ACTIVE_POINTS }
  if(available_quantity === 0 || quantity > available_quantity){
    return { error: responseMsg().INSUFFICIENT_STOCK }
  }

  const voucherRes = await voucherService.createOrIncreaseUserVoucher(authUserId, item.data, quantity)
  if(voucherRes.error) return voucherRes;

  const itemRes = await updateItemQuantity(itemId, quantity);
  if(itemRes.error) return itemRes;

  const upRes = await pointService.decreaseUserPoints(authUserId, pointCost);
  if(upRes.error) return upRes;

  return responseMsg().ITEM_PURCHASE_SUCCESSFUL
}

const updateItemQuantity = async (id, quantity) => {
  try {
    const query = 'UPDATE item_reward SET available_quantity = available_quantity - ? WHERE id = ?';
    await pool.query(query, [quantity, id])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
