const express = require('express');
const route = express.Router();
const profile = require('../controller/profile')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.get('/me', isAuth.authenticated, profile.getMyProfile )

  route.put('/me', isAuth.authenticated, profile.editProfile )

  route.get('/stats/me', isAuth.authenticated, profile.getMyStats )

  route.get('/races/me', isAuth.authenticated, profile.getMyRaces )

  route.get('/badges/me', isAuth.authenticated, profile.getMyBadges )

  route.get('/user/:user_id', isAuth.authenticated, profile.getUserProfile )

  route.get('/stats/:user_id', isAuth.authenticated, profile.getUserStats )

  route.get('/races/:user_id', isAuth.authenticated, profile.getUserRaces )

  route.get('/badges/:user_id', isAuth.authenticated, profile.getUserBadges )

  return route;
})();
