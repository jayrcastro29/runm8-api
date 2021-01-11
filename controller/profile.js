const profileService = require('../services/profileServices')
const pointService = require('../services/pointService')
const Person = require('../model/person')
const Address = require('../model/address')
const ImageFile = require('../model/image_file')
const ProfilePresenter = require('../presenter/profile')
const responseMsg = require('../helper/response')
const helper = require('../helper')
const eventRegService = require('../services/eventRegService')

exports.getMyProfile = async (req, res) => {
  const response = await profileService.getProfile(req.currentUser.id)
  if(response.error) return res.status(response.error.status).send(response)
  const presenter = new ProfilePresenter(response.data)
	res.status(200).send(presenter)
}

exports.editProfile = async (req, res) => {
  if(Object.keys(req.body).length === 0) return res.status(422).send({ error: responseMsg().INVALID_PARAMETER })

  const person = new Person(req.body).validateUpdate()
  const address = new Address(req.body).validateUpdate()
  const errors = [...person.error, ...address.error]
  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 })

  const response = await profileService.editProfile(person, address, req.currentUser.id)
  if(response.error) return res.status(response.error.status).send(response)

	res.status(response.status).send(response)
}

exports.updateAvatar = async (req, res) => {
  const profile = await profileService.getProfile(req.currentUser.id);
  if(profile.error) return profile

  const image = new ImageFile({ path: 'avatar', ...req.body })
  if(image.error.length > 0) return res.status(422).send({ error: image.error, status: 422 })

  delete image.error
  const response = await profileService.updateAvatar(req.currentUser.id, profile.data.avatar_url, image)
  if(response.error) return res.status(response.error.status).send(response)
	res.status(response.status).send(response)
}

exports.getMyStats = async (req, res) => {
  const response = await profileService.getStats(req.currentUser.id)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getMyRaces = async (req, res) => {
	let { completed, started } = req.query
  const response = await eventRegService.getRaces(req.currentUser.id, { completed, started })
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getMyBadges = async (req, res) => {
  const filters = {
    type: req.query.type ? req.query.type.toLowerCase() : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await profileService.getBadges(req.currentUser.id, limit, offset, filters)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getMyPoints = async (req, res) => {
  const response = await pointService.getUserPoints(req.currentUser.id)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(200).send(response)
}

exports.getMyVouchers = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await profileService.getVouchers(req.currentUser.id, limit, offset)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(200).send(response)
}

exports.getUserProfile = async (req, res) => {
  const response = await profileService.getUserProfile(req.currentUser.id, req.params.user_id)
  if(response.error) return res.status(response.error.status).send(response)
  const presenter = new ProfilePresenter(response.data)
	res.status(200).send(presenter)
}

exports.getUserStats = async (req, res) => {
  const response = await profileService.getStats(req.params.user_id)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getUserRaces = async (req, res) => {
  const response = await eventRegService.getRaces(req.params.user_id)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.getUserBadges = async (req, res) => {
  const filters = {
    type: req.query.type ? req.query.type.toLowerCase() : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const response = await profileService.getBadges(req.params.user_id, limit, offset, filters)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}
