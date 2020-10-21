const pool = require('../config/db');
const helperService = require('./helperService')
const profileService = require('./profileServices')
const Voucher = require('../model/voucher')
const responseMsg = require('../helper/response')

exports.getItemRewards = async (limit, offset) => {
	try {
    const query = `SELECT * FROM item_reward ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [limit, offset])
    return { data, count: data.length, status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.purchaseItem = async (authUserId, itemId, quantity) => {
  const points = await profileService.getPoints(authUserId)
  if(points.error) return points

  const item = await helperService.getByField('item_reward', 'id', itemId)
  if(item.error) return item;

  let { available_quantity, cost } = item.data;
  let pointCost = cost * quantity;

  console.log(pointCost, 'pointCost')
  console.log(points.data.remaining_points, 'remaining_points')
  if(pointCost > points.data.remaining_points) return { error: responseMsg().INSUFFICIENT_ACTIVE_POINTS }
  if(available_quantity === 0 || quantity > available_quantity){
    return { error: responseMsg().INSUFFICIENT_STOCK }
  }

  const voucherRes = await createOrUpdateUserVoucher(authUserId, item.data, quantity)
  if(voucherRes.error) return voucherRes;

  const itemRes = await updateItemQuantity(itemId, quantity);
  if(itemRes.error) return itemRes;

  const upRes = await updateUserPoints(authUserId, pointCost);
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

const createOrUpdateUserVoucher = async (userId, item, quantity) => {
  const userVoucher = await helperService.getByField('voucher', 'item_reward_id', item.id);
  if(userVoucher.error && userVoucher.status === 500) return userVoucher;
  if(userVoucher.data){
    return await updateUserVoucher(userVoucher.data.id, quantity);
  }
  return await createUserVoucher(userId, item, quantity);
}

const updateUserVoucher = async (id, quantity) =>  {
  try {
    await pool.query('UPDATE voucher SET quantity = quantity + ? WHERE id = ?', [quantity, id])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createUserVoucher = async (user_id, item, quantity) => {
  try {
    const voucher = new Voucher({
      user_id,
      item_reward_id: item.id,
      name: item.id,
      discount: item.amount,
      image_url: item.image_url,
      quantity,
    })
    if(voucher.error.length > 0) return { error: voucher.error, status: 500 }

    delete voucher.error
    await pool.query('INSERT INTO voucher SET ?', voucher)
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const updateUserPoints = async (userId, points) => {
  try {
    const query = `SET @points:= ?;
                  UPDATE user_point SET remaining_points = remaining_points - @points,
                  used_points = used_points + @points WHERE user_id = ?;`
    await pool.query(query, [points, userId])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
