const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const activity = require('../controller/activity')

module.exports = (() => {

  route.post('/sprint', isAuth.authenticated, isAuth.authorized(['user']), activity.createSprint )

  return route;
})();
