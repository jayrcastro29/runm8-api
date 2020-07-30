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

exports.editProfile = async (person, address, userId) => {
  try {
    delete person.error;
    delete address.error;
    let personUpdate, addressUpdate;
    if(Object.keys(person).length > 0){
      const query = 'UPDATE person SET ? WHERE user_id = ?'
      personUpdate = pool.query(query, [person, userId])
    }
    if(Object.keys(address).length > 0){
      const query = 'UPDATE address SET ? WHERE user_id = ?'
      addressUpdate = pool.query(query, [address, userId])
    }
    return Promise.all([personUpdate, addressUpdate]).then((data) => {
      return { data }
    })
  } catch (error) {
    return { error: error.sqlMessage }
  }
}
