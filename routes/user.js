const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const user = require('../controller/user')

module.exports = (() => {

  route.get('/leaderboards', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getLeaderboards )

  return route;
})();
