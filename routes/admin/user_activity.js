const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const userActivities = require('../../controller/admin/user_activity')

module.exports = (() => {
  route.post('/event/:event_id/register/:user_id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.registerUserEvent )

  route.get('/submissions', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.getAllSubmission )
  
  route.post('/submissions/:id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.approvedRunSubmission )

  route.put('/submissions/:id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.rejectRunSubmission )

  route.delete('/sprints/:sprint_id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.deleteUserSprints )

  route.post('/sprint/:user_id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.insertUserSprint )

  return route;
})();
