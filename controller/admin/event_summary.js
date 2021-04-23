const eventSummaryService = require('../../services/admin/eventSummaryService')

exports.getEventSummary = async (req, res) => {
  let { event_id } = req.params;

  const data = await eventSummaryService.getEventSummary(event_id)
  res.status(data.status).send(data)
}
