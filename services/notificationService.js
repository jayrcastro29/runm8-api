const NOTIFICATIONS = require('../helper/notifications')
const firebase = require('../config/firebase')
const { EVENT_REG_START, EVENT_BEF_REG_END, EVENT_START, EVENT_BEF_END } = NOTIFICATIONS();
const helper = require('../helper');
const { EVENT_REG_ACTIVATION, EVENT_REG_REJECTED } = NOTIFICATIONS();
const pool = require('../config/db')

exports.sendEventNotif = async (event, notification_type) => {
  let { id, title } = event;
  let data = {
    notification_type,
    event_id: id
  }

  const notification = eventNotif(notification_type, title, id)
  let { message, topic } = notification;
  return await firebase.sendTopic({ notification: message, data, topic })
}

const eventNotif = (notifType, title, eventId) => {
  switch(notifType){
    case 'event_reg_start':
      return { message: EVENT_REG_START(title), topic: 'all_users' }

    case 'event_bef_reg_end':
      return { message: EVENT_BEF_REG_END(title), topic: 'all_users' }

    case 'event_start':
      return { message: EVENT_START(title), topic: `${eventId}_registered` }

    case 'event_bef_end':
      return { message: EVENT_BEF_END(title), topic: `${eventId}_registered` }

    default:
      break;
  }
}

exports.sendEventRegNotif = async (regData, isApproved = 1) => {
  let { event_id, registration_number, id, user_id, title } = regData;

  const deviceToken = await getDevicesTokens(user_id)
  if(deviceToken.error) return {}

  let { tokens, first_name } = deviceToken
  let data = {
    notification_type: isApproved ? 'event_reg_activated' : 'event_reg_rejected',
    event_id,
    registration_number,
    event_registration_id: id
  }

  const notification = isApproved ? EVENT_REG_ACTIVATION(first_name, title) : EVENT_REG_REJECTED(title)
  if(isApproved){
    await this.subOnEventReg(user_id, event_id)
  }
  return await firebase.multiDevice({ tokens, notification, data })
}

const getDevicesTokens = async (userId) => {
  const userDevice = await this.getUserDevices(userId)
  if(userDevice.error) return userDevice
  let { first_name } = userDevice.data[0]
  let tokens = helper.extractValue(userDevice.data, 'token');
  return { tokens, first_name }
}

exports.subOnEventReg = async (userId, eventId) => {
  const devices = await getDevicesTokens(userId);
  let { tokens } = devices
  if(tokens.length === 0) return
  // subscribe user devices to this event's topic
  await firebase.subscribeTokens({ tokens, topic: `${eventId}_registered` })
}

exports.getUserDevices = async (userId) => {
  try {
    const query = `SELECT p.first_name, ud.* FROM user_device ud
                  LEFT JOIN person p ON p.user_id = ud.user_id
                  WHERE ud.user_id = ?`;
    const data = await pool.query(query, [userId])
    return { data, status: 200 }
  } catch (error) {
    console.log(error)
		return { error: error.sqlMessage, status: 500 }
  }
}
