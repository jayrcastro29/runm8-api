const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const event = require('../../controller/admin/event')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )
  
  route.put('/:registration_number/activation', isAuth.authenticated, isAuth.authorized(['admin']), event.activateUserRegistration )

  return route;
})();
