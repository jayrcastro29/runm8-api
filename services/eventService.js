const pool = require('../config/db');
const responseMsg = require('../helper/response')

exports.createEvent = async (event) => {
  delete event.error;
  try {
    await pool.query('INSERT INTO event SET ?', event)
    return responseMsg().EVENT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
