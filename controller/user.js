const userService = require('../services/userService')
const helper = require('../helper')
const friendService = require('../services/friendService')
const UserRelation = require('../model/user_relation')

exports.getMyRanking = async (req, res) => {
  let { category, gender, scope  } = req.query
	const filters = {
    category: category && ['pacing', 'distance'].includes(category.toLowerCase()) ? category.toLowerCase() : 'distance',
		gender: gender && ['male', 'female'].includes(gender.toLowerCase()) ? gender.toLowerCase() : null,
		scope: scope ? scope.toLowerCase() : 'global'
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const rankRes = await userService.getMyRanking(req.currentUser.id, limit, offset, filters)
  if(rankRes.error) return res.status(rankRes.error.status).send(rankRes)
  return res.status(rankRes.status).send(rankRes)
}

exports.followUser = async (req, res) => {
  const userRelation = new UserRelation({ follower_id: req.currentUser.id, user_id: req.params.user_id })
  if(userRelation.error.length > 0) return res.status(422).send({ status: 422, error: userRelation.error })

  delete userRelation.error;
  const followRes = await friendService.followUser(userRelation)
  if(followRes.error) return res.status(followRes.error.status).send(followRes)
  res.status(followRes.status).send(followRes)
}

exports.unfollowUser = async (req, res) => {
  const unfollowRes = await friendService.unfollowUser(req.currentUser.id, req.params.user_id)
  if(unfollowRes.error) return res.status(unfollowRes.error.status).send(unfollowRes)
  res.status(unfollowRes.status).send(unfollowRes)
}

exports.getMyFollowers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const followers = await friendService.getMyFollowers(req.currentUser.id, limit, offset)
  if(followers.error) return res.status(followers.error.status).send(followers)
  res.status(followers.status).send(followers)
}

exports.getMyFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const following = await friendService.getMyFollowing(req.currentUser.id, limit, offset)
  if(following.error) return res.status(following.error.status).send(following)
  res.status(following.status).send(following)
}

exports.getMyFriends = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const friends = await friendService.getMyFriends(req.currentUser.id, limit, offset)
  if(friends.error) return res.status(friends.error.status).send(friends)
  res.status(friends.status).send(friends)
}

exports.searchUser = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchUser(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchMyFollower = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchMyFollower(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchMyFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchMyFollowing(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchMyFriend = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchMyFriend(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getUserFollowers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const followers = await friendService.getUserFollowers(req.params.user_id, req.currentUser.id, limit, offset)
  if(followers.error) return res.status(followers.error.status).send(followers)
  res.status(followers.status).send(followers)
}

exports.getUserFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const following = await friendService.getUserFollowing(req.params.user_id, req.currentUser.id, limit, offset)
  if(following.error) return res.status(following.error.status).send(following)
  res.status(following.status).send(following)
}

exports.getUserFriends = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const friends = await friendService.getUserFriends(req.params.user_id, req.currentUser.id, limit, offset)
  if(friends.error) return res.status(friends.error.status).send(friends)
  res.status(friends.status).send(friends)
}

exports.searchUserFollower = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchUserFollower(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchUserFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchUserFollowing(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchUserFriend = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await friendService.searchUserFriend(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getAllUsers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.getAllUsers(limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getLeaderboards = async (req, res) => {
  let { category, gender, scope  } = req.query
  const filters = {
    category: category && ['pacing', 'distance'].includes(category.toLowerCase()) ? category.toLowerCase() : 'distance',
		gender: gender && ['male', 'female'].includes(gender.toLowerCase()) ? gender.toLowerCase() : null,
		scope: scope ? scope.toLowerCase() : 'global'
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const rankRes = await userService.getLeaderboards(limit, offset, filters)
  if(rankRes.error) return res.status(rankRes.error.status).send(rankRes)
  res.status(rankRes.status).send(rankRes)
}
