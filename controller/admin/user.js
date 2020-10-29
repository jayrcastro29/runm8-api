const userService = require('../../services/admin/userService')
const helper = require('../../helper')
const Person = require('../../model/person')
const Address = require('../../model/address')
const User = require('../../model/user')
const CONSTANTS = require('../../helper/constants')

exports.getAllUsers = async (req, res) => {
  let { role, active } = req.query
  const filters = {
    role: role && CONSTANTS().ROLES.includes(role.toLowerCase()) ? role : null,
    active: active || null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const users = await userService.getAllUsers(limit, offset, filters)
  if(users.error) return res.status(users.error.status).send(users)
  res.status(users.status).send(users)
}

exports.getUserById = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)
  res.status(user.status).send(user)
}

exports.updatePerson = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const person = new Person(req.body).validateUpdate()
  if(person.error.length > 0) return res.status(422).send({ error: person.error, status: 422 })

  const updateRes = await userService.updatePerson(req.params.id, person);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(updateRes.status).send(updateRes)
}

exports.updateAddress = async (req, res) => {
  const user = await userService.getUserById(req.params.id)
  if(user.error) return res.status(user.error.status).send(user)

  const address = new Address(req.body).validateUpdate()
  if(address.error.length > 0) return res.status(422).send({ error: address.error, status: 422 })

  const updateRes = await userService.updateAddress(req.params.id, address);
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

  const userParams = new User(req.body).validateChangePassword()
  if(userParams.error.length > 0) return res.status(422).send({ error: userParams.error, status: 422 })

  const updateRes = await userService.changeUserPassword(req.params.id, userParams);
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
