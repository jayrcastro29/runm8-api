const pool = require('../config/db');
const responseMsg = require('../helper/response')

exports.createSprint = async (sprint) => {
  delete sprint.error;
  try {
    await pool.query('INSERT INTO sprint SET ?', sprint)
    return responseMsg().SPRINT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
