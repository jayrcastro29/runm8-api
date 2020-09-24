const userService = require('../services/userService')
const helper = require('../helper')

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
