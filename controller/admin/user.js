const userService = require('../../services/admin/userService')
const helperService = require('../../services/helperService')
const activityService = require('../../services/activityService')
const excelService = require('../../services/excelService')
const helper = require('../../helper')
const Person = require('../../model/person')
const Address = require('../../model/address')
const User = require('../../model/user')
const CONSTANTS = require('../../helper/constants')

exports.getAllUsers = async (req, res) => {
  let { role, active, user } = req.query
  const filters = {
    role: role && CONSTANTS().ROLES.includes(role.toLowerCase()) ? role : null,
    active: ['1', '0'].includes(active) ? active : null,
    user: user || null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.getAllUsers(limit, offset, filters)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getNewActiveUsers = async (req, res) => {
  const users = await userService.getNewActiveUsers()
  if(users.error) return res.status(users.status).send(users)
  res.status(users.status).send(users)
}

exports.getUserRegistrationPerDay = async (req, res) => {
  const analytics = await userService.getUserRegistrationPerDay()
  if(analytics.error) return res.status(analytics.status).send(analytics)
  res.status(analytics.status).send(analytics)
}

exports.getUserById = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)
  res.status(user.status).send(user)
}

exports.updateUser = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const person = new Person(req.body).validateUpdate()
  const address = new Address(req.body).validateUpdate()
  const userParams = new User(req.body).validateUpdate()
  const errors = [...person.error, ...address.error, ...userParams.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const updateRes = await userService.updateUser(req.params.id, userParams, person, address);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(updateRes.status).send(updateRes)
}

exports.deactivateUser = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const updateRes = await userService.deactivateUser(req.params.id);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(updateRes.status).send(updateRes)
}

exports.activateUser = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const updateRes = await userService.activateUser(req.params.id);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(updateRes.status).send(updateRes)
}

exports.changeUserPassword = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const userParams = new User(req.body).validatePassword()
  if(userParams.error.length > 0) return res.status(422).send({ error: userParams.error, status: 422 })

  delete userParams.error;
  const updateRes = await helperService.updateByField('user', userParams, 'id', req.params.id);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(updateRes.status).send(updateRes)
}

exports.deleteUser = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const deleteRes = await userService.deleteUser(req.params.id);
  if(deleteRes.error) return res.status(deleteRes.error.status).send(deleteRes)

	res.status(deleteRes.status).send(deleteRes)
}

exports.getLeaderboards = async (req, res) => {
  let { category, gender } = req.query
  const fields = {
    pacing: 'average_pacing',
    distance: 'total_distance'
  }
  const filters = {
    category: category && Object.keys(fields).includes(category.toLowerCase())
              ? fields[category.toLowerCase()] : 'total_distance',
		gender: gender && ['male', 'female'].includes(gender.toLowerCase()) ? gender.toLowerCase() : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const rankRes = await userService.getLeaderboards(limit, offset, filters)
  if(rankRes.error) return res.status(rankRes.error.status).send(rankRes)
  res.status(rankRes.status).send(rankRes)
}

exports.getUserSprints = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const sprints = await activityService.getAllSprints(req.params.id, limit, offset)
  if(sprints.error) return res.status(sprints.error.status).send(sprints)
  res.status(sprints.status).send(sprints)
}

exports.getUserEmails = async (req, res) => {
  const excel = await excelService.extractUserEmails()
  if(excel.error) {
    return res.status(excel.error.status).send(excel)
  }
  res.status(excel.status).send(excel)
}
