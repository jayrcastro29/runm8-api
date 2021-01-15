const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const userActivities = require('../../controller/admin/user_activity')

module.exports = (() => {
  route.get('/submissions', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.getAllSubmission )
  
  route.post('/submissions/:id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.approvedRunSubmission )

  route.put('/submissions/:id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.rejectRunSubmission )

  route.delete('/submissions/:id', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.deleteApprovedRun )

  return route;
})();
