const helper = require('../../helper')
const adminActivityService = require('../../services/admin/activityService')
const Sprint = require('../../model/sprint')
const responseMsg = require('../../helper/response')

exports.getAllSubmission = async (req, res) => {
  let { status } = req.query
  const filters = {
    status: ['rejected', 'approved', 'pending'].includes(status) ? status : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const data = await adminActivityService.getAllSubmission(filters, limit, offset)
  res.status(data.status).send(data)
}

exports.approvedRunSubmission = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id);
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  const sprint = new Sprint({
    ...runSubmission.data,
    started_at: runSubmission.data.date,
    ended_at: runSubmission.data.date,
    type: 'manual_upload',
    status: 'published'
  })
  if(sprint.error.length > 0) return res.status(422).send({ error: sprint.error, status: 422 })

  delete sprint.error;

  const approveRes = await adminActivityService.approvedRunSub(req.params.id, sprint)
  res.status(approveRes.status).send(approveRes)
}

exports.rejectRunSubmission = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id);
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  const updateRes = await adminActivityService.updateRunSubmission(req.params.id, { status: 'rejected' })
  if(updateRes.error) return res.status(updateRes.status).send(updateRes)
  return res.status(200).send(responseMsg().RUN_SUBMISSION_REJECTED)
}
