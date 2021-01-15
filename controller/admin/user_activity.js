const helper = require('../../helper')
const adminActivityService = require('../../services/admin/activityService')
const Sprint = require('../../model/sprint')
const responseMsg = require('../../helper/response')
const ManualSprint = require('../../model/manual_sprint')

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

  const params = setManualSprintParams(runSubmission.data)
  if(params.error) return res.status(422).send(params)

  let { manualSprint, sprint } = params;

  const approveRes = await adminActivityService.approvedRunSub(req.params.id, sprint, manualSprint)
  res.status(approveRes.status).send(approveRes)
}

exports.rejectRunSubmission = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id);
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  const updateRes = await adminActivityService.updateRunSubmission(req.params.id, { status: 'rejected' })
  if(updateRes.error) return res.status(updateRes.status).send(updateRes)
  return res.status(200).send(responseMsg().RUN_SUBMISSION_REJECTED)
}

const setManualSprintParams = (submission) => {
  const sprint = new Sprint({
    ...submission,
    started_at: submission.run_date,
    ended_at: submission.run_date,
    type: 'manual_upload'
  })

  const manualSprint = new ManualSprint({
    sprint_submission_id: submission.id,
    sprint_id: sprint.id
  })

  let errors = [...manualSprint.error, ...sprint.error]

  if(errors.length > 0) return { error: errors, status: 422 }

  delete sprint.error;
  delete manualSprint.error;
  return { sprint, manualSprint }
}

exports.deleteApprovedRun = async (req, res) => {
  const runSubmission = await adminActivityService.getRunSubmission(req.params.id, 'approved');
  if(runSubmission.error) return res.status(runSubmission.status).send(runSubmission)

  const updateRes = await adminActivityService.deleteApprovedRun(runSubmission.data)
  if(updateRes.error) return res.status(updateRes.status).send(updateRes)
  // return res.status(200).send(responseMsg().RUN_SUBMISSION_REJECTED)

  res.send(runSubmission)
}
