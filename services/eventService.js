const pool = require('../config/db');
const responseMsg = require('../helper/response')
const helper = require('../helper')
const format = require('pg-format');

exports.createEvent = async (event, packages, categories) => {
  try {
    delete event.error;
    delete packages.error;
    delete categories.error
    await pool.query('INSERT INTO event SET ?', event)
    const packagesRes = createPackages(packages.list)
    const rewardRes = createRewards(packages.rewards)
    const categoryRes = createCategories(categories.list)

    return Promise.all([packagesRes, rewardRes, categoryRes]).then((res) => {
      if(res[0].error) return res[0]
      if(res[1].error) return res[1]
      if(res[2].error) return res[2]
      return responseMsg().EVENT_CREATED_SUCCESSFUL
    })
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getEvents = async (userId, limit, page, filters) => {
  const events = await getAllEvents(userId, limit, page, filters)
  if(events.error || events.data.length === 0) return events
  return { data: events.data, total_count: events.length, status: 200 }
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
    let keys = helper.getColumns(rewards[0])
    let values = helper.getValues(rewards)

    const query = format(`INSERT INTO event_reward (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getAllEvents = async (userId, limit, page, filters) => {
  let query = '';
  let filter = eventFilter(filters)

  query = `SELECT e.*, er.is_joined FROM event e LEFT JOIN event_registration er ON er.user_id = ? AND e.id = er.event_id
    ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?`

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

  const packages = await getPackagesByEventId(currentEvent.id)
  if(packages.error) return packages
  const categories = await getCategoriesByEventId(currentEvent.id)
  if(categories.error) return categories

  tempEvents.push({ ...currentEvent, ...{ packages: packages.data, categories: categories.data } })
  events.shift()
  if(events.length !== 0) {
    await setEvents(events, tempEvents)
  }
  return tempEvents
}

const createCategories = async (categories) => {
  try {
    let keys = helper.getColumns(categories[0])
    let values = helper.getValues(categories)

    const query = format(`INSERT INTO event_category (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getPackagesByEventId = async (eventId) => {
  try{
    const query = 'SELECT * FROM event_package WHERE event_id = ?'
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

const eventFilter = (filters) => {
  let { status, active } = filters;
  let filter = '';
  switch (status) {
    case 'pending':
      filter += 'WHERE reg_start_date >= now() AND reg_end_date <= now() AND er.is_joined = 0'
      break;
    case 'ongoing':
      filter += 'WHERE start_date >= now() AND end_date <= now()'
      break;
    case 'upcoming':
      filter += 'WHERE reg_start_date >= now() AND reg_end_date <= now() AND er.is_joined is NULL'
      break;
  
    default:
      break;
  }

  if(active !== null){
    filter += filter === '' ? `WHERE e.active = ${active}` : ` AND e.active = ${active}`
  }

  return filter;
}

const createPackages = async (packages) => {
  try {
    let keys = helper.getColumns(packages[0])
    let values = helper.getValues(packages)

    const query = format(`INSERT INTO event_package (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
} 
