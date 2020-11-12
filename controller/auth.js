const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const ProfilePresenter = require('../presenter/profile')
const authService = require('../services/authService')
const codeService = require('../services/codeService')
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')
const helper = require('../helper')

exports.signUp = async (req, res) => {
	const user = new User(req.body).validateInsert()
	const person = new Person({...req.body, user_id: user.id }).validateInsert()
	const address = new Address({...req.body, user_id: user.id }).validateInsert()
	const errors =  [...user.error, ...person.error, ...address.error ]
	if(errors.length > 0){
		return res.status(422).send({ error: errors, status: 422 })
	}
	let userRes = await authService.signUp({ user, person, address })
	if(userRes.error) return res.status(userRes.error.status).send(userRes)
	let sendMail = await codeService.sendEmailCode(userRes.email)

	if(sendMail.error) return res.status(sendMail.error.status).send(sendMail)
	res.status(200).send(new ProfilePresenter({...user, ...person, ...address }) )
}

exports.signIn = async (req, res) => {
	if(!req.body.email || !req.body.password) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })
	const authenticate = await authService.signIn(req.body)
	if(authenticate.error) return res.status(authenticate.error.status).send(authenticate)
	res.status(authenticate.status).send(authenticate)
}

exports.verifyUserEmail = async(req, res) => {
	const verify = await authService.verifyUserEmail(req.params)
	if(verify.error) return res.status(verify.error.status).send(verify)
	res.status(verify.status).send(verify)
}

exports.sendEmailCode = async (req, res) => {
	const sent = await codeService.sendEmailCode(req.params.email)
	if(sent.error) return res.status(sent.error.status).send(sent)
	res.status(sent.status).send(sent)
}

exports.checkEmailAvailability = async (req, res) => {
	if(!helper.isEmail(req.params.email)) return res.status(422).send({ error: responseMsg('email').INVALID_EMAIL })
  const email = await helperService.getByField('user', 'email', req.params.email, 'User')
	if(email.error){
		if(email.error.status === 500) return res.status(email.error.status).send(email);
		const emailAvailable = responseMsg().EMAIL_AVAILABLE
		return res.status(emailAvailable.status).send(emailAvailable)
	}
	const emailTaken = responseMsg().EMAIL_ALREADY_TAKEN
	res.status(emailTaken.status).send({ error: emailTaken })
}

exports.changePassword = async (req, res) => {
	const userPass = new User(req.body).validatePassword('user')
	if(userPass.error.length > 0) return res.status(422).send({ error: userPass.error, status: 422 })

	const passRes = await authService.changePassword(req.currentUser.id, req.body.password, userPass);
	if(passRes.error) return res.status(passRes.error.status).send(passRes)

	res.status(passRes.status).send(passRes)
}
