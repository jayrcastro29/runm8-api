const userService = require('../services/userService')
const helper = require('../helper')
const UserRelation = require('../model/user_relation')

exports.getLeaderboards = async (req, res) => {
	let { category, gender, scope  } = req.query
	const filters = {
    category: category && ['pacing', 'distance'].includes(category) ? category : 'distance',
		gender: gender && ['male', 'female'].includes(gender) ? gender : null,
		scope: scope || 'global'
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const rankRes = await userService.getLeaderboards(req.currentUser.id, limit, offset, filters)
  if(rankRes.error) return res.status(rankRes.error.status).send(rankRes)
  res.status(rankRes.status).send(rankRes)
}

exports.followUser = async (req, res) => {
  const userRelation = new UserRelation({ user_id: req.currentUser.id, following_user_id: req.params.user_id })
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
