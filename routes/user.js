const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const user = require('../controller/user')

module.exports = (() => {

  route.get('/leaderboards', isAuth.authenticated, user.getLeaderboards )

  route.post('/following/:user_id', isAuth.authenticated, user.followUser )
  
  route.delete('/following/:user_id', isAuth.authenticated, user.unfollowUser )

  route.get('/me/followers', isAuth.authenticated, user.getMyFollowers )

  route.get('/me/following', isAuth.authenticated, user.getMyFollowing )

  route.get('/me/friends', isAuth.authenticated, user.getMyFriends )

  route.get('/:user_id/followers', isAuth.authenticated, user.getUserFollowers )

  route.get('/:user_id/following', isAuth.authenticated, user.getUserFollowing )

  route.get('/:user_id/friends', isAuth.authenticated, user.getUserFriends )

  route.get('/search', isAuth.authenticated, user.searchUser )

  route.get('/followers/search', isAuth.authenticated, user.searchFollower )

  route.get('/following/search', isAuth.authenticated, user.searchFollowing )

  route.get('/friends/search', isAuth.authenticated, user.searchFriend )

  return route;
})();
