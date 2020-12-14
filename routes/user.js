const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const user = require('../controller/user')

module.exports = (() => {

  route.get('/leaderboards', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getMyRanking )

  route.post('/following/:user_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.followUser )

  route.delete('/following/:user_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.unfollowUser )

  route.post('/blacklist/:user_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.blockUser )

  route.delete('/blacklist/:user_id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.unblockUser )

  route.get('/blacklist', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getBlacklist )

  route.get('/me/followers', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getMyFollowers )

  route.get('/me/following', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getMyFollowing )

  route.get('/me/friends', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getMyFriends )

  route.get('/me/followers/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchMyFollower )

  route.get('/me/following/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchMyFollowing )

  route.get('/me/friends/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchMyFriend )

  route.get('/:user_id/followers', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getUserFollowers )

  route.get('/:user_id/following', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getUserFollowing )

  route.get('/:user_id/friends', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.getUserFriends )

  route.get('/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchUser )

  route.get('/:user_id/followers/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchUserFollower )

  route.get('/:user_id/following/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchUserFollowing )

  route.get('/:user_id/friends/search', isAuth.authenticated, isAuth.authorized(['user', 'admin']), user.searchUserFriend )

  return route;
})();
