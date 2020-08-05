const pool = require('../config/db');
const responseMsg = require('../helper/customMessages')
const helper = require('../helper')

exports.createSprint = async (sprint) => {
  delete sprint.error;
  try {
    await pool.query('INSERT INTO sprint SET ?', sprint)
    return responseMsg().SPRINT_CREATED_SUCCESSFULLY
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
