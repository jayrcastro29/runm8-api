const eventService = require('../services/eventService')
const notificationService = require('../services/notificationService')

exports.eventRegStart = async () => {
  const events = await eventService.getStartingReg();
  return await iterateSendEventNotifs(events.data, 'event_reg_start')
}

exports.eventBefRegEnd = async () => {
  const events = await eventService.getEndingReg();
  return await iterateSendEventNotifs(events.data, 'event_bef_reg_end')
}

exports.eventStart = async () => {
  const events = await eventService.getStarting();
  return await iterateSendEventNotifs(events.data, 'event_start')
}

exports.eventEnd = async () => {
  const events = await eventService.getEnding();
  return await iterateSendEventNotifs(events.data, 'event_bef_end')
}

const iterateSendEventNotifs = async (events = [], notification_type) => {
  if(events.length === 0) return {}

  await notificationService.sendEventNotif(events[0], notification_type)

  events.shift()
  return await iterateSendEventNotifs(events, notification_type)
}
