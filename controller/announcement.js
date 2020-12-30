const helper = require('../helper')
const Announcement = require('../model/announcement')
const helperService = require('../services/helperService')
const contentService = require('../services/contentService')
const responseMsg = require('../helper/response')

exports.createAnnouncement = async (req, res) => {
  const announcement = new Announcement(req.body)
  if(announcement.error.length > 0) return res.status(422).send({ error: announcement.error, status: 422 })
  delete announcement.error;

  const announceRes = await helperService.singleInsert('announcement', announcement);
  if(announceRes.error) return res.status(announceRes.error.status).send(announceRes)

  const success = responseMsg().ANNOUNCEMENT_CREATED_SUCCESSFULLY
  res.status(success.status).send(success)
}

exports.getAnnouncements = async (req, res) => {
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  let active = req.query.active || 1
  const announcements = await contentService.getAnnouncements(limit, offset, active)
  if(announcements.error) return res.status(announcements.error.status).send(announcements)
  res.status(announcements.status).send(announcements)
}

exports.deactivateAnnouncement = async (req, res) => {
  const announcement = await helperService.getByField('announcement', 'id', req.params.id);
  if(announcement.error) return res.status(announcement.error.status).send(announcement)

  const updateRes = await helperService.updateByField('announcement', { active: 0 }, 'id', req.params.id)
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

  res.status(200).send({})
}

exports.activateAnnouncement = async (req, res) => {
  const announcement = await helperService.getByField('announcement', 'id', req.params.id);
  if(announcement.error) return res.status(announcement.error.status).send(announcement)

  const updateRes = await helperService.updateByField('announcement', { active: 1 }, 'id', req.params.id)
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)

  res.status(200).send({})
}
