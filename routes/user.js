const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const user = require('../controller/user')

module.exports = (() => {

  route.get('/leaderboards', isAuth.authenticated, user.getLeaderboards )

  route.post('/following/:user_id', isAuth.authenticated, user.followUser )
  
  route.delete('/following/:user_id', isAuth.authenticated, user.unfollowUser )

  route.delete('/following/:user_id', isAuth.authenticated, user.unfollowUser )

  route.get('/followers', isAuth.authenticated, user.getFollowers )

  route.get('/following', isAuth.authenticated, user.getFollowing )

  route.get('/friends', isAuth.authenticated, user.getFriends )

  route.get('/search', isAuth.authenticated, user.searchUser )

  route.get('/follower/search', isAuth.authenticated, user.searchFollower )

  route.get('/following/search', isAuth.authenticated, user.searchFollowing )

  return route;
})();
