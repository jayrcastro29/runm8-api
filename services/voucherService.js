const pool = require('../config/db')
const responseMsg = require('../helper/response')
const Voucher = require('../model/voucher')
const helperService = require('./helperService')

exports.getUserVoucherById = async (id) => {
	try {
		const query = 'SELECT * FROM voucher WHERE quantity > 0 AND id = ?';
		const data = await pool.query(query, [id])
		if(data.length === 0) return { error: responseMsg('Voucher').NOT_EXIST }
		return { status: 200, data: data[0] }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.increaseUserVoucher = async (id, quantity) =>  {
  try {
    await pool.query(`UPDATE voucher SET quantity = quantity + ? WHERE id = ?`, [quantity, id])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.decreaseUserVoucher = async (id, quantity) =>  {
  try {
    await pool.query(`UPDATE voucher SET quantity = quantity - ? WHERE id = ?`, [quantity, id])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.createOrIncreaseUserVoucher = async (userId, item, quantity) => {
  const userVoucher = await getUserVoucher(userId, item.id);
  if(userVoucher.error && userVoucher.status === 500) return userVoucher;
  if(userVoucher.data){
    return await this.increaseUserVoucher(userVoucher.data.id, quantity);
  }
  return await this.createUserVoucher(userId, item, quantity);
}

exports.createUserVoucher = async (user_id, item, quantity) => {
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

const getUserVoucher = async (userId, voucherId) => {
  try {
    const query = `SELECT id FROM voucher WHERE user_id = ? AND item_reward_id = ?;`
    const data = await pool.query(query, [userId, voucherId])
    return { data: data[0], status: 200}
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
