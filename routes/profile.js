const express = require('express');
const route = express.Router();
const profile = require('../controller/profile')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.get('/me', isAuth.authenticated, profile.getMyProfile )

  route.put('/me', isAuth.authenticated, profile.editProfile )

  route.put('/me/avatar', isAuth.authenticated, profile.updateAvatar )

  route.get('/me/stats', isAuth.authenticated, profile.getMyStats )

  route.get('/me/races', isAuth.authenticated, profile.getMyRaces )

  route.get('/me/badges', isAuth.authenticated, profile.getMyBadges )

  route.get('/me/points', isAuth.authenticated, profile.getMyPoints )
  
  route.get('/me/vouchers', isAuth.authenticated, profile.getMyVouchers )

  route.get('/:user_id', isAuth.authenticated, profile.getUserProfile )

  route.get('/:user_id/stats', isAuth.authenticated, profile.getUserStats )

  route.get('/:user_id/races', isAuth.authenticated, profile.getUserRaces )

  route.get('/:user_id/badges', isAuth.authenticated, profile.getUserBadges )

  return route;
})();
