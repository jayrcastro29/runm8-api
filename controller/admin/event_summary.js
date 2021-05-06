const eventSummaryService = require('../../services/admin/eventSummaryService')
const helper = require('../../helper')

exports.getEventSummary = async (req, res) => {
  let { event_id } = req.params;

  const data = await eventSummaryService.getEventSummary(event_id)
  res.status(data.status).send(data)
}

exports.getFinishersInfo = async (req, res) => {
  let { event_id } = req.params;
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const rewards = await eventSummaryService.getFinishersInfo(event_id, limit, offset);
  res.status(rewards.status).send(rewards)
}
