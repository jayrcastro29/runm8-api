const eventService = require('../../services/admin/eventService')
const helperService = require('../../services/helperService')
const helper = require('../../helper')
const responseMsg = require('../../helper/response')
const participantService = require('../../services/admin/partipantService')

exports.getParticipants = async (req, res) => {
  let { event_id } = req.params;

  const event = await helperService.getByField('event', 'id', event_id)
  if(event.error) return res.status(event.error.status).send(event)

  let { status } = req.query
  const filters = {
    status: ['registered', 'pending'].includes(status) ? status : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const data = await participantService.getAllParticipants(event_id, filters, limit, offset)
  res.status(data.status).send(data)
}
