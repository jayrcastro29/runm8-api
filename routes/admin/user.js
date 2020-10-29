const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const user = require('../../controller/admin/user')

module.exports = (() => {

  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), user.getAllUsers )

  route.get('/leaderboards', isAuth.authenticated, isAuth.authorized(['admin']), user.getLeaderboards )

  return route;
})();
