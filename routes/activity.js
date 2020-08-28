const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const activity = require('../controller/activity')

module.exports = (() => {

  route.post('/sprints', isAuth.authenticated, isAuth.authorized(['user']), activity.createSprint )

  route.post('/event_registration/:event_id/category/:category_id', isAuth.authenticated, isAuth.authorized(['user']), activity.joinEvent )

  return route;
})();
