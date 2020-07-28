const profileService = require('../services/profileServices')

exports.getProfile = async (req, res) => {
  const response = await profileService.getProfile(req.currentUser.id)
  if(response.error) return res.status(400).send({ error: response.error })
  delete req.currentUser.id
	res.status(200).send({ data: {...response, ...req.currentUser} })
}
