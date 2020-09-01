const pool = require('../config/db');
const responseMsg = require('../helper/response')
const helper = require('../helper')
const format = require('pg-format');
const eventRegService = require('./eventRegService')

exports.saveEvent = async (event, packages, categories, images, rewardAttr) => {
  const eventRes = await createEvent(event)
  if(eventRes.error) return eventRes

  const packagesRes = await createPackages(packages.list)
  if(packagesRes.error) return packagesRes

  const rewardRes = await createRewards(rewardAttr.rewards)
  if(rewardRes.error) return rewardRes

  const attrRes = await createRewardAttribute(rewardAttr.attributes)
  if(attrRes.error) return attrRes

  const categoryRes = await createCategories(categories.list)
  if(categoryRes.error) return categoryRes

  const imagesRes = await createEventImages(images.list)
  if(imagesRes.error) return imagesRes

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.getEvents = async (userId, limit, offset, filters) => {
  const events = await getAllEvents(userId, limit, offset, filters)
  if(events.error || events.data.length === 0) return events
  const data = await setEvents(events.data, [])
  return { data, total_count: data.length, status: 200 }
}

exports.getEventDetail = async (eventId) => {
  const event = await getEventById(eventId)
  if(event.error) return event;

  const participants = await eventRegService.getEventParticipants(eventId, { limit: 10, page: 1 });
  if(participants.error) return participants;

  const participantCount = await eventRegService.getParticipantTotal(eventId)
  if(participantCount.error) return participantCount;

  const images = await getEventImagesByEventId(eventId)
  if(images.error) return images;

  const categories = await getCategoriesByEventId(eventId)
  if(categories.error) return categories;

  const rewards = await getRewardsByEventId(eventId);
  if(rewards.error) return rewards;

  return {
    data: {
      ...event.data,
      participants: participants.data,
      total_participants: participantCount.total_count,
      images: images.data,
      categories: categories.data,
      rewards: rewards.data },
    status: 200
  }
}


const createEvent = async (event) => {
  try {
    delete event.error;
    return await pool.query('INSERT INTO event SET ?', event)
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

const createRewardAttribute = async (attributes) => {
  try {
    let keys = helper.getColumns(attributes[0])
    let values = helper.getValues(attributes)

    const query = format(`INSERT INTO reward_attribute (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createEventImages = async (images) => {
  try {
    let keys = helper.getColumns(images[0])
    let values = helper.getValues(images)

    const query = format(`INSERT INTO image (${keys}) VALUES %L`, values)
    return await pool.query(query)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
} 

const getAllEvents = async (userId, limit, offset, filters) => {
  let query = '';
  let filter = eventFilter(filters)

  query = `SELECT e.*, er.is_joined FROM event e LEFT JOIN event_registration er ON er.user_id = ? AND e.id = er.event_id
    ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?`

  try{
    const data = await pool.query(query, [userId, limit, offset])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const setEvents = async (events, tempEvents) => {
  tempEvents = tempEvents ? tempEvents : []
  let currentEvent = events[0]

  const images = await getEventImagesByEventId(currentEvent.id)
  if(images.error) return images

  tempEvents.push({ ...currentEvent, ...{ images: images.data[0] }})

  events.shift()
  if(events.length !== 0) {
    await setEvents(events, tempEvents)
  }
  return tempEvents
}

const getEventById = async (eventId) => {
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

const getRewardsByPackageId = async (packageId) => {
  try{
    const query = 'SELECT * FROM event_reward WHERE package_id = ?'
    const data = await pool.query(query, [packageId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getRewardsByEventId = async (eventId) => {
  try{
    const query = 'SELECT * FROM event_reward WHERE event_id = ?'
    const data = await pool.query(query, [eventId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getPackagesByEventId = async (eventId) => {
  try{
    const query = 'SELECT id, name, package_fee FROM event_package WHERE event_id = ?'
    const data = await pool.query(query, [eventId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getCategoriesByEventId = async (eventId) => {
  try{
    const query = 'SELECT id, distance, badge_url FROM event_category WHERE event_id = ? ORDER BY distance DESC'
    const data = await pool.query(query, [eventId])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getEventImagesByEventId = async (eventId) => {
  try{
    const query = 'SELECT id, src, position FROM image WHERE type = "event" AND reference_id = ? ORDER BY position ASC'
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
