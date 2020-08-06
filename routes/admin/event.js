const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const event = require('../../controller/admin/event')

module.exports = (() => {

  route.post('/events', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )

  return route;
})();
