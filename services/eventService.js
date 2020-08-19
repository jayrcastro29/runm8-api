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

exports.getEvents = async (userId, limit, page, active) => {
  const events = await getAllEvents(userId, limit, page, active)
  if(events.error || events.data.length === 0) return events
  const data = await setEvents(events.data)
  if(data.error) return data
  return { data, total_count: data.length, status: 200 }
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

const getAllEvents = async (userId, limit, page, active) => {
  let query = '';
  if(active !== null){
    query = `SELECT e.*, er.is_joined FROM event e LEFT JOIN event_registration er ON er.user_id = ? AND e.id = er.event_id
            WHERE e.active = ${active} AND er.is_joined is NULL or er.is_joined = 0 ORDER BY created_at DESC LIMIT ? OFFSET ?`
  }else{
    query = `SELECT e.*, er.is_joined FROM event e LEFT JOIN event_registration er ON er.user_id = ? AND e.id = er.event_id
            WHERE er.is_joined is NULL or er.is_joined = 0 ORDER BY created_at DESC LIMIT ? OFFSET ?`
  }
  try{
    const data = await pool.query(query, [userId, limit, page])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const setEvents = async (events, tempEvents) => {
  tempEvents = tempEvents ? tempEvents : []
  let currentEvent = events[0]

  const rewards = await getRewardsByEventId(currentEvent.id)
  if(rewards.error) return rewards
  const categories = await getCategoriesByEventId(currentEvent.id)
  if(categories.error) return categories

  tempEvents.push({ ...currentEvent, ...{ rewards: rewards.data, categories: categories.data } })
  events.shift()
  if(events.length !== 0) {
    await setEvents(events, tempEvents)
  }
  return tempEvents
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

const getRewardsByEventId = async (eventId) => {
  try{
    const query = 'SELECT * FROM finisher_reward WHERE event_id = ?'
    const data = await pool.query(query, [eventId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getCategoriesByEventId = async (eventId) => {
  try{
    const query = 'SELECT * FROM event_category WHERE event_id = ? ORDER BY distance DESC'
    const data = await pool.query(query, [eventId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
