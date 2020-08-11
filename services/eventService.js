const pool = require('../config/db');
const responseMsg = require('../helper/response')

exports.createEvent = async (event, rewards) => {
  try {
    delete event.error;
    delete rewards.error;
    await pool.query('INSERT INTO event SET ?', event)
    const rewardRes = await createRewards(rewards)
    if(rewardRes.error) return rewardRes;
    return responseMsg().EVENT_CREATED_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getEvents = async (limit, page, active) => {
  let query = '';
  if(active !== null){
    query = `SELECT * FROM event WHERE active = ${active} ORDER BY created_at DESC LIMIT ? OFFSET ?`
  }else{
    query = 'SELECT * FROM event ORDER BY created_at DESC LIMIT ? OFFSET ?';
  }

  try{
    const data = await pool.query(query, [limit, page])
    return { data, status: 200 }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createRewards = async (rewards) => {
  try {
    return await pool.query('INSERT INTO finisher_reward SET ?', rewards.list)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
