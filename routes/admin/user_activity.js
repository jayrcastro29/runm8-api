const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const userActivities = require('../../controller/admin/user_activity')

module.exports = (() => {
  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), userActivities.getAllSubmission )

  return route;
})();
