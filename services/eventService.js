const pool = require('../config/db');
const responseMsg = require('../helper/response')
const helper = require('../helper')
const format = require('pg-format');

exports.createEvent = async (event, rewards, categories) => {
  try {
    delete event.error;
    delete rewards.error;
    await pool.query('INSERT INTO event SET ?', event)
    const rewardRes = await createRewards(rewards)
    if(rewardRes.error) return rewardRes;

    const categoryRes = await createCategories(categories)
    if(categoryRes.error) return categoryRes;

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
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getEventById = async (eventId) => {
  try{
    const data = await pool.query('SELECT * FROM event WHERE id = ?', [eventId])
    if(data.length === 0){
      return { error: responseMsg('Event').ERROR_NOT_FOUND }
    }
    return { status: 200, data: data[0] }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getEventRegUser = async (event_id) => {
  try {
    const data = await pool.query('SELECT * FROM event_registration WHERE event_id = ?', [event_id])
    return { data, status: 200, total_count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createRewards = async (rewards) => {
  try {
    let keys = helper.getColumns(rewards.list[0])
    let values = helper.getValues(rewards.list)

    const query = format(`INSERT INTO finisher_reward (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createCategories = async (categories) => {
  try {
    let keys = helper.getColumns(categories.list[0])
    let values = helper.getValues(categories.list)

    const query = format(`INSERT INTO event_category (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
