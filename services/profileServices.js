const pool = require('../config/db')
const responseMsg = require('../helper/customMessages')

exports.getProfile = async (userId) => {
  try {
    const query = 'SELECT * FROM person, address WHERE person.user_id = ? AND address.user_id = person.user_id'
    const data = await pool.query(query, [userId])
    if(data.length == 0) return { error: responseMsg('Profile').NOT_EXIST, status: 400 }
    return data[0]
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.editProfile = async (person, address, userId) => {
  try {
    delete person.error;
    delete address.error;
    let personUpdate, addressUpdate;
    if(Object.keys(person).length > 0){
      personUpdate = pool.query('UPDATE person SET ? WHERE user_id = ?', [person, userId])
    }
    if(Object.keys(address).length > 0){
      addressUpdate = pool.query('UPDATE address SET ? WHERE user_id = ?', [address, userId])
    }
    return Promise.all([personUpdate, addressUpdate]).then((data) => {
      if((data[0] && data[0].error) || (data[1] && data[1].error)) return { error: responseMsg().PROFILE_UPDATE_ERROR, status: 500 }
      return { message: responseMsg().PROFILE_UPDATE_SUCCESSFUL }
    })
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
