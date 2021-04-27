const eventService = require('../services/eventService')
const notificationService = require('../services/notificationService')

exports.eventRegStart = async () => {
  const events = await eventService.getStartingReg();
  console.log(events, 'EVENTS REG STARTING TODAY')
  return await iterateSendEventNotifs(events.data, 'event_reg_start')
}

exports.eventBefRegEnd = async () => {
  const events = await eventService.getEndingReg();
  console.log(events, 'EVENTS REG ENDING TODAY')
  return await iterateSendEventNotifs(events.data, 'event_bef_reg_end')
}

exports.eventStart = async () => {
  const events = await eventService.getStarting();
  console.log(events, 'EVENTS STARTING TODAY')
  return await iterateSendEventNotifs(events.data, 'event_start')
}

exports.eventEnd = async () => {
  const events = await eventService.getEnding();
  console.log(events, 'EVENTS REG ENDING TODAY')
  return await iterateSendEventNotifs(events.data, 'event_bef_end')
}

const iterateSendEventNotifs = async (events = [], notification_type) => {
  if(events.length === 0) return {}

  console.log('SENDING NOTIF', events[0].title)

  const res = await notificationService.sendEventNotif(events[0], notification_type)

  console.log(res)

  events.shift()
  return await iterateSendEventNotifs(events, notification_type)
}
