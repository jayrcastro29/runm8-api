const express = require('express');
const route = express.Router();
const profile = require('../controller/profile')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.get('/profile', isAuth.authorize, profile.getProfile )

  route.put('/profile', isAuth.authorize, profile.editProfile )

  return route;
})();
