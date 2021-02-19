const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const activity = require('../controller/activity')

module.exports = (() => {

  route.post('/sprints', isAuth.authenticated, isAuth.authorized(['user']), activity.createSprint )

  route.get('/sprints', isAuth.authenticated, isAuth.authorized(['user']), activity.getAllSprints )
  
  route.post('/event_registration/:event_id/category/:category_id/package/:package_id',
            isAuth.authenticated, isAuth.authorized(['user']),
            activity.joinEvent )

  route.get('/logs', isAuth.authenticated, isAuth.authorized(['user']), activity.getActivityLogs )
  
  route.get('/race/:event_id', isAuth.authenticated, isAuth.authorized(['user']), activity.getEventSprints )

  route.get('/event_registration/:registration_id', isAuth.authenticated, isAuth.authorized(['user']), activity.getEventRegistrationDetails )

  route.post('/event_registration/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), activity.uploadPaymentProof )

  route.get('/event_registration/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), activity.getPaysum )

  route.post('/sprints/submission', isAuth.authenticated, isAuth.authorized(['user']), activity.submitRun )

  route.get('/sprints/submission', isAuth.authenticated, isAuth.authorized(['user']), activity.getRunSubmissions )

  route.get('/races/:run_date', isAuth.authenticated, isAuth.authorized(['user']), activity.getInProgressRaces )

  route.get('/:user_id/sprints', isAuth.authenticated, isAuth.authorized(['user']), activity.getOtherUserSprints )

  route.get('/:user_id/race/:event_id', isAuth.authenticated, isAuth.authorized(['user']), activity.getOtherUserEventSprints )

  return route;
})();
