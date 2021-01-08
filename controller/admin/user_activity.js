const helper = require('../../helper')
const responseMsg = require('../../helper/response')
const userActivityService = require('../../services/admin/activityService')

exports.getAllSubmission = async (req, res) => {
  let { status } = req.query
  const filters = {
    status: ['rejected', 'approved', 'pending'].includes(status) ? status : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const data = await userActivityService.getAllSubmission(filters, limit, offset)
  res.status(data.status).send(data)
}
