const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const ProfilePresenter = require('../presenter/profile')
const authService = require('../services/authService')
const codeService = require('../services/codeService')
const responseMsg = require('../helper/customMessages')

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
	let sendMail = await codeService.sendEmailCode(userRes.email)
	if(sendMail.error) return res.status(sendMail.status).send({ error: sendMail.error })
	res.status(200).send( new ProfilePresenter({...user, ...person, ...address }) )
}

exports.signIn = async (req, res) => {
	if(!req.body.email || !req.body.password) return res.status(400).send({ error: responseMsg().INVALID_PARAMETER })
	const authenticate = await authService.signIn(req.body)
	if(authenticate.error) return res.status(authenticate.status).send({ error: authenticate.error })
	res.status(200).send(authenticate)
}

exports.verifyAccount = async(req, res) => {
	if(!req.body.code || !req.body.id) return res.status(400).send({ error: responseMsg().INVALID_PARAMETER })
	const verify = await authService.verifyAccount(req.body)
	if(verify.error) return res.status(verify.status).send({ error: verify.error })
	res.status(200).send(verify)
}

exports.sendEmailCode = async (req, res) => {
	if(!req.body.email) return res.status(400).send({ error: responseMsg().INVALID_PARAMETER })
	const verify = await codeService.sendEmailCode(req.body.email)
	if(verify.error) return res.status(verify.status).send({ error: verify.error })
	res.status(200).send(verify)
}