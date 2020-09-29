const express = require('express');
const route = express.Router();
const profile = require('../controller/profile')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.get('/me', isAuth.authenticated, profile.getProfile )

  route.put('/me', isAuth.authenticated, profile.editProfile )

  route.get('/stats', isAuth.authenticated, profile.getStats )

  route.get('/races', isAuth.authenticated, profile.getRaces )

  route.get('/badges', isAuth.authenticated, profile.getBadges )

  route.get('/:user_id', isAuth.authenticated, profile.getUserProfile )

  return route;
})();
