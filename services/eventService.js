const pool = require('../config/db');
const responseMsg = require('../helper/response')
const eventRegService = require('./eventRegService')
const adminEventService = require('./admin/eventService')
const helperService = require('./helperService')
const helper = require('../helper')

exports.saveEvent = async (event, packages, categories, images, rewardAttr) => {
  const eventRes = await createEvent(event, packages.list)
  if(eventRes.error) return await deleteEventOnError(event.id, eventRes)

  const categoryRes = await helperService.insert('event_category', categories.list)
  if(categoryRes.error) return await deleteEventOnError(event.id, categoryRes)

  const packagesRes = await helperService.insert('event_package', packages.list)
  if(packagesRes.error) return await deleteEventOnError(event.id, packagesRes)

  if(rewardAttr.rewards.length > 0) {
    const rewardRes = await helperService.insert('event_reward', rewardAttr.rewards)
    if(rewardRes.error) return await deleteEventOnError(event.id, rewardRes)
    
    const attrRes = await helperService.insert('reward_attribute', rewardAttr.attributes)
    if(attrRes.error) return await deleteEventOnError(event.id, attrRes)
  }

  const imagesRes = await helperService.insert('image', [...images.list, ...rewardAttr.images])
  if(imagesRes.error) return await deleteEventOnError(event.id, imagesRes)

  return responseMsg().EVENT_CREATED_SUCCESSFUL
}

exports.getEvents = async (userId, limit, offset, filters) => {
  const events = await getAllEvents(userId, limit, offset, filters)
  if(events.error || events.data.length === 0) return events
  const data = await setEventImages(events.data, [])
  return { data, total_count: data.length, status: 200 }
}

exports.getEventDetail = async (authUserId, eventId) => {
  const event = await this.getEventAndRegistration(eventId, authUserId)
  if(event.error) return event;

	let { limit, offset } = helper.limitPage()
  const participants = await eventRegService.getEventParticipants(authUserId, eventId, limit, offset);
  if(participants.error) return participants;

  const participantCount = await eventRegService.getParticipantTotal(eventId)
  if(participantCount.error) return participantCount;

  const images = await this.getEventImagesByEventId(eventId)
  if(images.error) return images;

  const categories = await getCategoriesByEventId(eventId)
  if(categories.error) return categories;

  const entitlements = await getEntitlementImagesByEventId(eventId);
  if(entitlements.error) return entitlements;

  return {
    data: {
      ...event.data,
      participants: participants.data,
      total_participants: participantCount.total_count,
      images: images.data,
      categories: categories.data,
      entitlements: entitlements.data
    },
    status: 200
  }
}

exports.getEventEntitlements = async (eventId) => {
  const event = await adminEventService.getEventById(eventId)
  if(event.error) return event;

  const categories = await getCategoriesByEventId(eventId)
  if(categories.error) return categories;
  
  const packages = await getPackagesByEventId(eventId)
  if(packages.error) return packages;

  let data = await setPackageRewards(packages.data, [])
  if(data.error) return data;
  
  return {
    data: {
      packages: data,
      categories: categories.data
    },
    status: 200
  }
}

exports.getEventAndRegistration = async (eventId, userId) => {
  try {
    const query = `SELECT e.*, COALESCE(er.is_registered, -1) as is_registered FROM event e
                  LEFT JOIN event_registration er ON er.event_id = e.id AND er.user_id = ?
                  WHERE e.id = ?`
    const data = await pool.query(query, [userId, eventId])
    if(data.length === 0){
      return { error: responseMsg('Event').ERROR_NOT_FOUND }
    }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const deleteEventOnError = async (id, error) => {
  const eventRes = await helperService.delete('event', id )
  if(eventRes.error) return eventRes;
  const imageRes = await helperService.deleteByQuery('image', `WHERE secondary_ref_id = ? AND (type = 'event' OR type = 'reward')`, [id] )
  if(imageRes.error) return imageRes;
  return error
}

const createEvent = async (event, packages) => {
  try {
    event.has_free_package = packages.find((package) => package.package_fee == 0) !== undefined ? 1 : 0
    delete event.error;
    return await pool.query('INSERT INTO event SET ?', event)
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getAllEvents = async (userId, limit, offset, filters) => {
  let query = '';
  let filter = eventFilter(filters)

  query = `SELECT e.*, COALESCE(er.is_registered, -1) as is_registered,
            er.id as event_registration_id, er.registration_number, SUM(ep.package_fee) as fee FROM event e
          LEFT JOIN event_registration er ON er.user_id = ? AND e.id = er.event_id
          INNER JOIN event_package ep ON ep.event_id = e.id
          ${filter} GROUP BY er.id, e.id
          ORDER BY fee DESC, e.reg_end_date ASC LIMIT ? OFFSET ?`

  try{
    const data = await pool.query(query, [userId, limit, offset])
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const setEventImages = async (events, tempEvents = []) => {
  let currentEvent = events[0]

  const images = await this.getEventImagesByEventId(currentEvent.id)
  if(images.error) return images

  tempEvents.push({ ...currentEvent, ...{ image: images.data[0] }})

  events.shift()
  if(events.length !== 0) {
    await setEventImages(events, tempEvents)
  }
  return tempEvents
}

const setPackageRewards = async (packages = [], tempPackages = []) => {
  if(packages.length === 0) return tempPackages
  const rewards = await this.getRewardsByPackageId(packages[0].id)
  if(rewards.error) return rewards

  const rewardAttribute = await setRewardAttrImg(rewards.data);
  if(rewardAttribute.error) return rewardAttribute
  tempPackages.push({...packages[0], rewards: rewardAttribute})

  packages.shift()
  if(packages.length !== 0) return await setPackageRewards(packages, tempPackages)
  return tempPackages
}

const setRewardAttrImg = async (rewards, tempRewardAttr = []) => {
  if(rewards.length === 0) return tempRewardAttr
  const rewardAttribute = await this.getRewardAttrByRewardId(rewards[0].id)
  if(rewardAttribute.error) return rewardAttribute

  const rewardImg = await this.getRewardImagesByRewardId(rewards[0].id)
  if(rewardImg.error) return rewardImg

  tempRewardAttr.push({...rewards[0], attributes: rewardAttribute.data, images: rewardImg.data })
  rewards.shift()
  if(rewards.length !== 0) return await setRewardAttrImg(rewards, tempRewardAttr)
  return tempRewardAttr
}

const getPackagesByEventId = async (eventId) => {
  const packFields = ['id', 'event_id', 'name', 'package_fee', 'position']
  const query = 'WHERE event_id = ? ORDER BY position ASC, package_fee ASC'
  return await helperService.getAllFromTable(packFields, 'event_package', query, [eventId])
}

exports.getRewardsByPackageId = async (packageId) => {
  const rewardFields = ['id', 'event_id', 'event_package_id', 'name']
  const query = 'WHERE event_package_id = ?'
  return await helperService.getAllFromTable(rewardFields, 'event_reward', query, [packageId])
}

exports.getRewardAttrByRewardId = async (rewardId) => {
  const fields = ['id', 'event_reward_id', 'name', 'options']
  const query = 'WHERE event_reward_id = ?'
  return await helperService.getAllFromTable(fields, 'reward_attribute', query, [rewardId])
}

exports.getRewardImagesByRewardId = async (rewardId) => {
  try {
    const query = `SELECT i.id, primary_ref_id as reward_id, secondary_ref_id as event_id, src, position FROM image_relation ir
                  LEFT JOIN image i ON i.id = ir.image_id
                  WHERE ir.primary_ref_id = ? AND i.type = 'reward';`
    const data = await pool.query(query, [rewardId])
    return { data, status: 200, total_count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getEntitlementImagesByEventId = async (eventId) => {
  try {
    const query = `SET @eventId = ?;
                  SELECT DISTINCT src FROM image_relation ir
                  LEFT JOIN image i ON i.id = ir.image_id
                  WHERE ir.secondary_ref_id = @eventId AND i.type = 'reward';`
    const data = await pool.query(query, [eventId])
    return { data: data[1], status: 200, total_count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getCategoriesByEventId = async (eventId) => {
  try {
    const query = `SET @eventId = ?;
                  SELECT ec.id, event_id, distance, src, ec.type FROM event_category ec
                  LEFT JOIN image_relation ir ON ir.primary_ref_id = ec.id AND ir.secondary_ref_id = @eventId
                  LEFT JOIN image i ON i.id = ir.image_id
                  WHERE ec.event_id = @eventId AND ec.type = 'run' AND i.type = 'badge';
                  
                  SELECT ec.id, event_id, distance, src, ec.type FROM event_category ec
                  LEFT JOIN image_relation ir ON ir.primary_ref_id = ec.id AND ir.secondary_ref_id = @eventId
                  LEFT JOIN image i ON i.id = ir.image_id
                  WHERE ec.event_id = @eventId AND ec.type = 'ride' AND i.type = 'badge';`
    const data = await pool.query(query, [eventId])
    return {
      status: 200,
      data: { run: data[1], ride: data[2] },
      total_count: data[1].length + data[2].length
    }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getEventImagesByEventId = async (eventId) => {
  try {
    const query = `SET @eventId = ?;
                  SELECT i.id, primary_ref_id as event_id, src, position FROM image_relation ir
                  LEFT JOIN image i ON i.id = ir.image_id
                  WHERE ir.primary_ref_id = @eventId AND ir.secondary_ref_id = @eventId AND i.type = 'event' 
                  ORDER BY ir.position ASC;`
    const data = await pool.query(query, [eventId])
    return { data: data[1], status: 200, total_count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const eventFilter = (filters) => {
  let { status, active } = filters;
  let filter = '';
  switch (status) {
    case 'pending':
      filter += 'WHERE UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() <= e.reg_end_date AND er.is_registered = 0'
      break;
    case 'ongoing':
      filter += 'WHERE UTC_TIMESTAMP() >= e.reg_start_date AND UTC_TIMESTAMP() < e.end_date AND er.is_registered is NULL'
      break;
    case 'upcoming':
      filter += 'WHERE UTC_TIMESTAMP() <= e.reg_start_date AND UTC_TIMESTAMP() < e.start_date AND er.is_registered is NULL'
      break;

    default:
      break;
  }

  if(active !== undefined && active != null && active !== ''){
    filter += filter === '' ? `WHERE e.active = ${active}` : ` AND e.active = ${active}`
  }

  return filter;
}

exports.getStartingReg = async () => {
  try {
    const query = `SELECT id, title FROM event
                  WHERE ((UNIX_TIMESTAMP() - UNIX_TIMESTAMP(reg_start_date)) / 3600) BETWEEN -12 AND 12;`
    const data = await pool.query(query)
    return { data, status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getEndingReg = async () => {
  try {
    const query = `SELECT id, title FROM event
                  WHERE DATE(reg_end_date) = DATE(UTC_TIMESTAMP())`
    const data = await pool.query(query)
    console.log(data)
    return { data, status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getStarting = async () => {
  try {
    const query = `SELECT id, title FROM event
                  WHERE ((UNIX_TIMESTAMP() - UNIX_TIMESTAMP(start_date)) / 3600) BETWEEN -12 AND 12;`
    const data = await pool.query(query)
    return { data, status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getEnding = async () => {
  try {
    const query = `SELECT id, title FROM event
                  WHERE DATE(end_date) = DATE(UTC_TIMESTAMP())`
    const data = await pool.query(query)
    return { data, status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
