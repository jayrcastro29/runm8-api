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

  route.get('/me/followers/search', isAuth.authenticated, user.searchMyFollower )

  route.get('/me/following/search', isAuth.authenticated, user.searchMyFollowing )

  route.get('/me/friends/search', isAuth.authenticated, user.searchMyFriend )

  route.get('/:user_id/followers', isAuth.authenticated, user.getUserFollowers )

  route.get('/:user_id/following', isAuth.authenticated, user.getUserFollowing )

  route.get('/:user_id/friends', isAuth.authenticated, user.getUserFriends )

  route.get('/search', isAuth.authenticated, user.searchUser )

  route.get('/:user_id/followers/search', isAuth.authenticated, user.searchUserFollower )

  route.get('/:user_id/following/search', isAuth.authenticated, user.searchUserFollowing )

  route.get('/:user_id/friends/search', isAuth.authenticated, user.searchUserFriend )

  route.get('/all', isAuth.authenticated, isAuth.authorized(['admin']), user.getAllUsers )

  return route;
})();
