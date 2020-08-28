const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const ProfilePresenter = require('../presenter/profile')
const authService = require('../services/authService')
const codeService = require('../services/codeService')
const responseMsg = require('../helper/response')

exports.signUp = async (req, res) => {
	const user = new User(req.body).validateBeforeSave()
	const person = new Person({...req.body, user_id: user.id }).validateBeforeSave()
	const address = new Address({...req.body, user_id: user.id }).validateBeforeSave()
	const errors =  [...user.error, ...person.error, ...address.error ]
	if(errors.length > 0){
		return res.status(422).send({ error: errors, status: 422 })
	}
	let userRes = await authService.signUp({ user, person, address })
	if(userRes.error) return res.status(userRes.error.status).send(userRes)
	let sendMail = await codeService.sendEmailCode(userRes.email)
	if(sendMail.error) return res.status(sendMail.error.status).send(sendMail)
	res.status(200).send({ data: new ProfilePresenter({...user, ...person, ...address }), status: 200 } )
}

exports.signIn = async (req, res) => {
	if(!req.body.email || !req.body.password) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })
	const authenticate = await authService.signIn(req.body)
	if(authenticate.error) return res.status(authenticate.error.status).send(authenticate)
	res.status(authenticate.status).send(authenticate)
}

exports.verifyAccount = async(req, res) => {
	if(!req.params.code || !req.params.id) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })
	const verify = await authService.verifyAccount(req.params)
	if(verify.error) return res.status(verify.error.status).send(verify)
	res.status(verify.status).send(verify)
}

exports.sendEmailCode = async (req, res) => {
	if(!req.params.email) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })
	const sent = await codeService.sendEmailCode(req.params.email)
	if(sent.error) return res.status(sent.error.status).send(sent)
	res.status(sent.status).send(sent)
}

exports.checkEmail = async (req, res) => {
	if(!req.params.email) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })
	const email = await authService.getUserByEmail(req.params.email)
	if(email.error){
		if(email.error.status === 500) return res.status(email.status).send(email);
		return res.status(responseMsg().EMAIL_AVAILABLE.status).send(responseMsg().EMAIL_AVAILABLE)
	}
	res.status(responseMsg().EMAIL_ALREADY_TAKEN.status).send({ error: responseMsg().EMAIL_ALREADY_TAKEN })
}
