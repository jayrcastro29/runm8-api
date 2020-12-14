const userService = require('../services/userService')
const helperService = require('../services/helperService')
const helper = require('../helper')
const UserRelation = require('../model/user_relation')
const responseMsg = require('../helper/response')

exports.getMyRanking = async (req, res) => {
  let { category, gender, scope  } = req.query
  const fields = {
    pacing: 'average_pacing',
    distance: 'total_distance'
  }
	const filters = {
    category: category && Object.keys(fields).includes(category.toLowerCase())
              ? fields[category.toLowerCase()] : 'total_distance',
		gender: gender && ['male', 'female'].includes(gender.toLowerCase()) ? gender.toLowerCase() : null,
		scope: scope ? scope.toLowerCase() : 'global'
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const rankRes = await userService.getMyRanking(req.currentUser.id, limit, offset, filters)
  if(rankRes.error) return res.status(rankRes.error.status).send(rankRes)
  return res.status(rankRes.status).send(rankRes)
}

exports.followUser = async (req, res) => {
  const userRelation = new UserRelation({ related_id: req.currentUser.id, relating_id: req.params.user_id, type: 'follow' })
  if(userRelation.error.length > 0) return res.status(422).send({ status: 422, error: userRelation.error })

  delete userRelation.error;
  const followRes = await userService.followUser(userRelation)
  if(followRes.error) return res.status(followRes.error.status).send(followRes)
  res.status(followRes.status).send(followRes)
}

exports.unfollowUser = async (req, res) => {
  const unfollowRes = await userService.unfollowUser(req.currentUser.id, req.params.user_id)
  if(unfollowRes.error) return res.status(unfollowRes.error.status).send(unfollowRes)
  res.status(unfollowRes.status).send(unfollowRes)
}

exports.getMyFollowers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const followers = await userService.getMyFollowers(req.currentUser.id, limit, offset)
  if(followers.error) return res.status(followers.error.status).send(followers)
  res.status(followers.status).send(followers)
}

exports.getMyFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const following = await userService.getMyFollowing(req.currentUser.id, limit, offset)
  if(following.error) return res.status(following.error.status).send(following)
  res.status(following.status).send(following)
}

exports.getMyFriends = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const friends = await userService.getMyFriends(req.currentUser.id, limit, offset)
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
  const users = await userService.searchMyFollower(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchMyFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchMyFollowing(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchMyFriend = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchMyFriend(req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getUserFollowers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const followers = await userService.getUserFollowers(req.params.user_id, req.currentUser.id, limit, offset)
  if(followers.error) return res.status(followers.error.status).send(followers)
  res.status(followers.status).send(followers)
}

exports.getUserFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const following = await userService.getUserFollowing(req.params.user_id, req.currentUser.id, limit, offset)
  if(following.error) return res.status(following.error.status).send(following)
  res.status(following.status).send(following)
}

exports.getUserFriends = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const friends = await userService.getUserFriends(req.params.user_id, req.currentUser.id, limit, offset)
  if(friends.error) return res.status(friends.error.status).send(friends)
  res.status(friends.status).send(friends)
}

exports.searchUserFollower = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchUserFollower(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchUserFollowing = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchUserFollowing(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.searchUserFriend = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.searchUserFriend(req.params.user_id, req.currentUser.id, req.query.keyword, limit, offset)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.blockUser = async (req, res) => {
  const userRelation = new UserRelation({ type: 'block', related_id: req.currentUser.id, relating_id: req.params.user_id })
  if(userRelation.error.length > 0) return res.status(422).send({ status: 422, error: userRelation.error })

  delete userRelation.error
  const blockRes = await userService.blockUser(userRelation);
  if(blockRes.error) return res.status(blockRes.error.status).send(blockRes)
  res.status(blockRes.status).send(blockRes)
}

exports.unblockUser =  async (req, res) => {
  const unfollowRes = await userService.unblockUser(req.currentUser.id, req.params.user_id)
  if(unfollowRes.error) return res.status(unfollowRes.error.status).send(unfollowRes)
  res.status(unfollowRes.status).send(unfollowRes)
}

exports.getBlacklist = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const followers = await userService.getBlacklist(req.currentUser.id, limit, offset)
  if(followers.error) return res.status(followers.error.status).send(followers)
  res.status(followers.status).send(followers)
}
