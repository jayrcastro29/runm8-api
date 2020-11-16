const User = require('../model/user')
const Person = require('../model/person')
const Address = require('../model/address')
const SocialLogin = require('../model/social_login')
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
	let sendMail = await codeService.sendEmailCode(user)

	if(sendMail.error) return res.status(sendMail.error.status).send(sendMail)
	res.status(200).send(new ProfilePresenter({...user, ...person, ...address }) )
}

exports.signInViaFB = async (req, res) => {
	// const user = new User(req.body).validateInsert()
	// const person = new Person({...req.body, user_id: user.id }).validateInsert()
	// const address = new Address({...req.body, user_id: user.id }).validateInsert()
	// const errors =  [...user.error, ...person.error, ...address.error ]
	// if(errors.length > 0){
		// return res.status(422).send({ error: errors, status: 422 })
	// }
	// const login = new SocialLogin({
	// 	user_id
	// 	provider_key: req.body.userId,
	// 	provider_type: 'facebook'
	// });
	// if(login.error.length > 0) return res.status(422).send({ error: login.error, status: 422 })

	console.log(req.body)
	let userRes = await authService.signInViaFB(req.body)
	if(userRes.error) return res.status(userRes.status).send(userRes)

	// res.status(200).send(new ProfilePresenter({...user, ...person, ...address }) )
	res.status(200).send(userRes)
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
	const user = await helperService.getByField('user', 'email', req.params.email, 'User')
  if(user.error){
    if(user.error.status === 404) return res.status(user.error.status).send(user);
		return res.status(500).send(responseMsg().VERIFICATION_CODE_SENDING_ERROR);
  }
  if(user.data.active) return res.status(500).send(responseMsg().EMAIL_ALREADY_VERIFIED)

	const sent = await codeService.sendEmailCode(user.data)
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

exports.getResetPwCode = async (req, res) => {
	const user = await helperService.getByField('user', 'email', req.params.email, 'User')
  if(user.error){
    if(user.error.status === 404) return res.status(user.error.status).send(user);
    return res.status(500).send(responseMsg().VERIFICATION_CODE_SENDING_ERROR);
  }

	const sent = await codeService.sendResetPwCode(user.data)
	if(sent.error) return res.status(sent.error.status).send(sent)
	res.status(sent.status).send(sent)
}

exports.verifyResetPwCode = async (req, res) => {
	const user = await helperService.getByField('user', 'email', req.params.email, 'User')
  if(user.error){
    if(user.error.status === 404) return res.status(user.error.status).send(user);
    return res.status(500).send(responseMsg().VERIFICATION_CODE_SENDING_ERROR);
	}

	const verifyRes = await authService.verifyResetPwCode(user.data, req.params.code)
	if(verifyRes.error) return res.status(verifyRes.error.status).send(verifyRes)
	res.status(verifyRes.status).send(verifyRes)
}

exports.resetPassword = async (req, res) => {
	const userPass = new User(req.body).validatePassword() // reset password like an admin, does not require "current_password" field
	if(userPass.error.length > 0) return res.status(422).send({ error: userPass.error, status: 422 })

  delete userPass.error;
  const updateRes = await helperService.updateByField('user', userPass, 'id', req.currentUser.id);
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

	res.status(200).send(responseMsg().PASSWORD_UPDATED_SUCCESSFULLY)
}
