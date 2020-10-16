const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const event = require('../controller/event')

module.exports = (() => {

  route.post('/events', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )
  
  route.get('/events', isAuth.authenticated, isAuth.authorized(['user', 'admin']), event.getEvents )

  route.get('/event/:id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), event.getEventDetail )

  route.get('/event/:id/entitlements', isAuth.authenticated, isAuth.authorized(['user', 'admin']), event.getEventEntitlements )

  route.get('/event/:id/participants', isAuth.authenticated, isAuth.authorized(['user', 'admin']), event.getEventParticipants )

  route.get('/event/:id/participants/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), event.searchEventParticipants )

  route.put('/event/registration/:registration_number/activation', isAuth.authenticated, isAuth.authorized(['admin']), event.activateUserRegistration )

  return route;
})();
