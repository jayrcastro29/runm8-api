const pool = require('../config/db');
const responseMsg = require('../helper/response')
const helper = require('../helper')
const format = require('pg-format');
const eventRegService = require('./eventRegService')
const helperService = require('./helperService')

exports.saveEvent = async (event, packages, categories, images, rewardAttr) => {
  const eventRes = await createEvent(event)
  if(eventRes.error) return await deleteEventOnError(event.id, eventRes)

  const categoryRes = await helperService.insert('event_category', categories.list)
  if(categoryRes.error) return await deleteEventOnError(event.id, categoryRes)

  const packagesRes = await helperService.insert('event_package', packages.list)
  if(packagesRes.error) return await deleteEventOnError(event.id, packagesRes)

  const rewardRes = await helperService.insert('event_reward', rewardAttr.rewards)
  if(rewardRes.error) return await deleteEventOnError(event.id, rewardRes)
  
  const imagesRes = await helperService.insert('image', [...images.list, ...rewardAttr.images])
  if(imagesRes.error) return await deleteEventOnError(event.id, imagesRes)

  const attrRes = await helperService.insert('reward_attribute', rewardAttr.attributes)
  if(attrRes.error) return await deleteEventOnError(event.id, attrRes)

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.getEvents = async (userId, limit, offset, filters) => {
  const events = await getAllEvents(userId, limit, offset, filters)
  if(events.error || events.data.length === 0) return events
  const data = await setEventImages(events.data, [])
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

  const rewards = await getRewardImagesByEventId(eventId);
  if(rewards.error) return rewards;

  return {
    data: {
      ...event.data,
      participants: participants.data,
      total_participants: participantCount.total_count,
      images: images.data,
      categories: categories.data,
      entitlements: rewards.data },
    status: 200
  }
}

exports.getEventEntitlements = async (eventId) => {
  const event = await getEventById(eventId)
  if(event.error) return event;

  const categoryFields = ['id', 'event_id', 'distance', 'badge_url']
  const categoryQuery = 'WHERE event_id = ? ORDER BY distance DESC'
  const categories = await helperService.getAllFromTable(categoryFields, 'event_category', categoryQuery, [eventId])
  if(categories.error) return categories;
  

  const packFields = ['id', 'event_id', 'name', 'package_fee']
  const packages = await helperService.getAllFromTable(packFields, 'event_package', 'WHERE event_id = ?', [eventId])
  if(packages.error) return packages;

  let data = await setPackageRewards(packages.data, [])
  if(data.error) return data;
  
  return {
    data: {
      packages: data,
      categories: categories.data
    },
    total_count: data.length,
    status: 200
  }
}

const deleteEventOnError = async (id, error) => {
  const eventRes = await helperService.delete('event', id )
  if(eventRes.error) return eventRes;
  const imageRes = await helperService.deleteByQuery('image', `WHERE secondary_ref_id = ? AND (type = 'event' OR type = 'reward')`, [id] )
  if(imageRes.error) return imageRes;
  return error
}

const createEvent = async (event) => {
  try {
    delete event.error;
    return await pool.query('INSERT INTO event SET ?', event)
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

const setEventImages = async (events, tempEvents = []) => {
  let currentEvent = events[0]

  const images = await getEventImagesByEventId(currentEvent.id)
  if(images.error) return images

  tempEvents.push({ ...currentEvent, ...{ images: images.data[0] }})

  events.shift()
  if(events.length !== 0) {
    await setEventImages(events, tempEvents)
  }
  return tempEvents
}

const setPackageRewards = async (packages, tempPackages = []) => {
  const rewardFields = ['id', 'event_id', 'event_package_id', 'name']
  const rewards = await helperService.getAllFromTable(rewardFields, 'event_reward', 'WHERE event_package_id = ?', [packages[0].id])
  if(rewards.error) return rewards

  const rewardAttribute = await setRewardAttrImg(rewards.data);
  if(rewardAttribute.error) return rewardAttribute

  tempPackages.push({...packages[0], rewards: rewardAttribute})
  packages.shift()
  if(packages.length !== 0) return await setPackageRewards(packages, tempPackages)
  return tempPackages
}

const setRewardAttrImg = async (rewards, tempRewardAttr = []) => {
  const fields = ['id', 'event_reward_id', 'name', 'options']
  const query = 'WHERE event_reward_id = ?'
  const rewardAttribute = await helperService.getAllFromTable(fields, 'reward_attribute', query, [rewards[0].id])
  if(rewardAttribute.error) return rewardAttribute

  const imgFields = ['id', 'primary_ref_id as reward_id', 'secondary_ref_id as event_id', 'type', 'src', 'position']
  const imgQuery = 'WHERE primary_ref_id = ? AND type = "reward"'
  const rewardImg = await helperService.getAllFromTable(imgFields, 'image', imgQuery, [rewards[0].id])
  if(rewardImg.error) return rewardImg

  tempRewardAttr.push({...rewards[0], attributes: rewardAttribute.data, images: rewardImg.data })
  rewards.shift()
  if(rewards.length !== 0) return await setRewardAttrImg(rewards, tempRewardAttr)
  return tempRewardAttr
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

const getRewardImagesByEventId = async (eventId) => {
  try{
    const query = `SELECT id, primary_ref_id as reward_id, secondary_ref_id as event_id, src, position FROM image
                  WHERE secondary_ref_id = ? AND type = 'reward'`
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
    const query = 'SELECT id, src, position FROM image WHERE type = "event" AND primary_ref_id = ? ORDER BY position ASC'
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
