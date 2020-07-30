const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const authService = require('../services/authService')

exports.signUp = async (req, res) => {
	const user = new User(req.body).validateBeforeSave()
	const person = new Person({...req.body, user_id: user.id }).validateBeforeSave()
	const address = new Address({...req.body, user_id: user.id }).validateBeforeSave()
	const errors =  [...user.error, ...person.error, ...address.error ]
	if(errors.length > 0){
		return res.status(400).send({ error: errors })
	}
	let response = await authService.signUp({ user, person, address })
	let statusCode = response.error ? 400 : 200
	res.status(statusCode).send(response)
}

exports.signIn = async (req, res) => {
  if(Object.keys(req.body).length === 0) return res.status(500).send()
	const authenticate = await authService.signIn(req.body)
	let statusCode = authenticate.error ? 400 : 200
	res.status(statusCode).send(authenticate)
}