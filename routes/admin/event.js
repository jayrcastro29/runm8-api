const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const event = require('../../controller/admin/event')
const category = require('../../controller/admin/category')
const entitlement = require('../../controller/admin/entitlement')
const participant = require('../../controller/admin/participant')
const eventSummary = require('../../controller/admin/event_summary')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )

  route.post('/:event_id/images', isAuth.authenticated, isAuth.authorized(['admin']), event.addEventImages )

  route.post('/:event_id/category', isAuth.authenticated, isAuth.authorized(['admin']), category.addEventCategory )

  route.post('/:event_id/package', isAuth.authenticated, isAuth.authorized(['admin']), entitlement.addEventPackage )

  route.get('/:event_id/summary', isAuth.authenticated, isAuth.authorized(['admin']), eventSummary.getEventSummary )

  route.get('/:event_id/rewards', isAuth.authenticated, isAuth.authorized(['admin']), eventSummary.getFinishersInfo)

  route.get('/:event_id/extract_finishers', isAuth.authenticated, isAuth.authorized(['admin']), event.extractFinishersInfo)

  route.get('/:event_id/extract_participants', isAuth.authenticated, isAuth.authorized(['admin']), event.extractParticipants)

  route.delete('/:event_id/package/:package_id', isAuth.authenticated, isAuth.authorized(['admin']), entitlement.deleteEventPackage )

  route.put('/:event_id/activate', isAuth.authenticated, isAuth.authorized(['admin']), event.activateEvent )
  
  route.put('/:event_id/deactivate', isAuth.authenticated, isAuth.authorized(['admin']), event.deactivateEvent )

  route.put('/:registration_number/activation', isAuth.authenticated, isAuth.authorized(['admin']), event.activateUserRegistration )

  route.get('/:event_id/participants', isAuth.authenticated, isAuth.authorized(['admin']), participant.getParticipants )

  route.get('/:registration_number/payment', isAuth.authenticated, isAuth.authorized(['admin']), participant.getParticipantPayment )
  
  route.patch('/:registration_number/payment', isAuth.authenticated, isAuth.authorized(['admin']), event.rejectParticipantProof )

  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), event.getEvents )

  return route;
})();
