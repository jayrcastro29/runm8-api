const User = require('../model/user')

exports.create = async (req, res) => {
	const user = new User(req.body)
	if(Object.values(user.errors).length > 0){
		return res.status(400).send({ errors: user.errors })
	}
	let response = await User.create(user)
	let statusCode = response.success ? 200 : 400
	res.status(statusCode).send(response)
}