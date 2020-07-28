const pool = require('../config/db')
const responseMsg = require('../helper/customMessages')

exports.getProfile = async (userId) => {
  try {
    const query = 'SELECT * FROM person, address WHERE person.user_id = ? AND address.user_id = person.user_id'
    const data = await pool.query(query, [userId])
    if(data.length == 0) return { error: responseMsg('Profile').NOT_EXIST }
    return data[0]
  } catch (error) {
    return { error: error.sqlMessage }
  }
}
