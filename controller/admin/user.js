const userService = require('../../services/admin/userService')
const helper = require('../../helper')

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
