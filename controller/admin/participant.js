const eventService = require('../../services/admin/eventService')
const helperService = require('../../services/helperService')
const helper = require('../../helper')
const responseMsg = require('../../helper/response')
const participantService = require('../../services/admin/participantService')

exports.getParticipants = async (req, res) => {
  let { event_id } = req.params;
  let { view, status, user } = req.query

  const event = await helperService.getByField('event', 'id', event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  let data;
  if(view === 'race'){
    const filters = {
      status: ['completed', 'uncompleted'].includes(status) ? status === 'completed' ? 1 : 0 : null,
      user: user || null
    }
    data = await participantService.getParticipantsRace(event_id, limit, offset, filters)
  }else{
    const filters = {
      status: ['registered', 'pending', 'rejected'].includes(status) ? status : null,
      user: user || null
    }
    data = await participantService.getAllParticipants(event_id, filters, limit, offset)
  }
  res.status(data.status).send(data)
  
}

exports.getParticipantPayment = async (req, res) => {
  let { registration_number } = req.params;
  const registration = await helperService.getByField('event_registration', 'registration_number', registration_number)
  if(registration.error) return res.status(registration.error.status).send(registration)
  
  const proof = await helperService.getByField('payment_proof', 'event_registration_id', registration.data.id);
  if(proof.error){
    if(proof.error.status === 500) return res.status(proof.error.status).send(proof)
    if(proof.error.status === 404) return res.status(200).send(responseMsg().NO_PAYMENT_PROOF)
  }
  res.status(proof.status).send(proof)
}

exports.getParticipantRewards = async (req, res) => {
  let { registration_id } = req.params;
  const participant = await helperService.getByField('participant', 'event_registration_id', registration_id)
  if(participant.error) return res.status(participant.error.status).send(participant)

  const rewards = await participantService.getParticipantRewards(participant.data.id);
  res.status(rewards.status).send(rewards)
}

exports.getParticipantRaceLogs = async (req, res) => {
  let { registration_id } = req.params;
  const registration = await helperService.getByField('event_registration', 'id', registration_id)
  if(registration.error) return res.status(registration.error.status).send(registration)

  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);

  const logs = await participantService.getParticipantsRaceLog(registration_id, limit, offset);
  res.status(logs.status).send(logs)
}
