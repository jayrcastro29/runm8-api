const User = require('../model/user')
const authService = require('../services/authService')

exports.signUp = async (req, res) => {
	const user = new User(req.body)
	if(Object.values(user.error).length > 0){
		return res.status(400).send({ error: user.error })
	}
	let response = await authService.signUp(user)
	let statusCode = response.error ? 400 : 200
	res.status(statusCode).send(response)
}

exports.signIn = async (req, res) => {
	const authenticate = await authService.signIn(req.body)
	let statusCode = authenticate.error ? 400 : 200
	res.status(statusCode).send(authenticate)
}