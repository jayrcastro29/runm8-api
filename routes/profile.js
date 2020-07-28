const express = require('express');
const route = express.Router();
const profile = require('../controller/profile')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.get('/profile', isAuth.authorize, profile.getProfile )

  return route;
})();
