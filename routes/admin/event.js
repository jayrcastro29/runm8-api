const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const event = require('../../controller/admin/event')
const category = require('../../controller/admin/category')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )

  route.post('/:event_id/category', isAuth.authenticated, isAuth.authorized(['admin']), category.addEventCategory )
  
  route.put('/:registration_number/activation', isAuth.authenticated, isAuth.authorized(['admin']), event.activateUserRegistration )

  return route;
})();
