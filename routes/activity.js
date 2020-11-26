const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const activity = require('../controller/activity')

module.exports = (() => {

  route.post('/sprints', isAuth.authenticated, isAuth.authorized(['user', 'admin']), activity.createSprint )

  route.get('/sprints', isAuth.authenticated, isAuth.authorized(['user', 'admin']), activity.getAllSprints )
  
  route.post('/event_registration/:event_id/category/:category_id/package/:package_id',
            isAuth.authenticated, isAuth.authorized(['user', 'admin']),
            activity.joinEvent )

  route.get('/logs', isAuth.authenticated, isAuth.authorized(['user', 'admin']), activity.getActivityLogs )
  
  route.get('/race/:event_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), activity.getEventSprints )

  route.get('/event_registration/:registration_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), activity.getEventRegistrationDetails )

  return route;
})();