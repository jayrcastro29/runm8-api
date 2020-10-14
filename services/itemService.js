const pool = require('../config/db');

exports.getItemRewards = async (limit, offset) => {
	try {
    const query = `SELECT * FROM item_reward ORDER BY created_at DESC LIMIT ? OFFSET ?`
    const data = await pool.query(query, [limit, offset])
    return { data, count: data.length, status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
