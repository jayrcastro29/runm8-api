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

const createRewards = async (rewards) => {
  try {
    return await pool.query('INSERT INTO finisher_reward SET ?', rewards.list)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
