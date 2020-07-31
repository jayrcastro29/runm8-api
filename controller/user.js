const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const ProfilePresenter = require('../presenter/profile')
const authService = require('../services/authService')
const codeService = require('../services/codeService')

exports.signUp = async (req, res) => {
	const user = new User(req.body).validateBeforeSave()
	const person = new Person({...req.body, user_id: user.id }).validateBeforeSave()
	const address = new Address({...req.body, user_id: user.id }).validateBeforeSave()
	const errors =  [...user.error, ...person.error, ...address.error ]
	if(errors.length > 0){
		return res.status(400).send({ error: errors })
	}
	let userRes = await authService.signUp({ user, person, address })
	if(userRes.error) return res.status(userRes.status).send({ error: userRes.error })
	let sendMail = await codeService.sendRegistrationCode(userRes)
	if(sendMail.error) return res.status(sendMail.status).send({ error: sendMail.error })
	res.status(200).send( new ProfilePresenter({...user, ...person, ...address }) )
}

exports.signIn = async (req, res) => {
  if(Object.keys(req.body).length === 0) return res.status(500).send()
	const authenticate = await authService.signIn(req.body)
	let statusCode = authenticate.error ? 400 : 200
	res.status(statusCode).send(authenticate)
}