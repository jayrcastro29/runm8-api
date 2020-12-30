const pool = require('../config/db');

exports.getAnnouncements = async (limit, offset, active) => {
  try {
    const filter = typeof active === 'number' ? `WHERE active = ${active}` : ''
    const query = `SELECT * FROM announcement ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?;`
    const data = await pool.query(query, [limit, offset])
    return { data, status: 200, count: data.length }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}
