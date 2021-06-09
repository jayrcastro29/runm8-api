const Event = require('../../model/event')
const eventService = require('../../services/admin/eventService')
const imageService = require('../../services/imageService')
const helperService = require('../../services/helperService')
const ImageRelation = require('../../model/image_relation')
const helper = require('../../helper')
const responseMsg = require('../../helper/response')
const excelService = require('../../services/excelService')

exports.createEvent = async (req, res) => {
  let { images, ...eventParams } = req.body;
  const event = new Event(eventParams)
  if(event.error.length > 0) return res.status(422).send({ error: event.error, status: 422 })

  const duplicates = helper.validateDuplicates(['position', 'id'], images)
  if(duplicates.error) return res.status(422).send(duplicates)

  const imgIds = helper.extractValue(images, 'id')
  const img = await imageService.validateImage(Object.assign([], imgIds), 'event', true)
  if(img.error) return res.status(img.status).send(img)

  const imgRelation = setImageRelation(Object.assign([], images), event.id)
  if(imgRelation.error.length > 0) return res.status(422).send(imgRelation)

  delete imgRelation.error;
  delete event.error;
  const eventRes = await eventService.createEvent(event, imgRelation.data);
  if(eventRes.error) return res.status(eventRes.status).send(eventRes);
  res.send(eventRes)
}

exports.getEvents = async (req, res) => {
  let { active, status } = req.query
  const filters = {
    active: active || null,
    status: status ? status.toLowerCase() : null
  }
  const { limit, offset } = helper.limitPage(req.query.limit, req.query.page);
  const eventRes = await eventService.getEvents(limit, offset, filters)
  if(eventRes.error) return res.status(eventRes.error.status).send(eventRes)
  res.status(eventRes.status).send(eventRes)
}

exports.addEventImages = async (req, res) => {
  let { event_id } = req.params;
  let { images } = req.body;

  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const duplicates = helper.validateDuplicates(['position', 'id'], images)
  if(duplicates.error) return res.status(422).send(duplicates)

  const imgIds = helper.extractValue(images, 'id')
  const img = await imageService.validateImage(Object.assign([], imgIds), 'event', true)
  if(img.error) return res.status(img.status).send(img)

  const imgRelation = setImageRelation(Object.assign([], images), event_id)
  if(imgRelation.error.length > 0) return res.status(422).send(imgRelation)

  const response = await helperService.insert('image_relation', imgRelation.data)
  if(response.error) return res.status(response.error.status).send(response)
  res.status(response.status).send(response)
}

exports.activateEvent = async (req, res) => {
  let { event_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const validation = await validateEventActivation(event_id);
  if(validation.error) return res.status(validation.error.status).send(validation)

  const updateRes = await helperService.updateByField('event', { active: 1 }, 'id', event_id)
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)
  res.send({})
}

exports.deactivateEvent = async (req, res) => {
  let { event_id } = req.params;
  const event = await eventService.getEventById(event_id)
  if(event.error) return res.status(event.error.status).send(event)

  const validation = await validateEventActivation(event_id);
  if(validation.error) return res.status(validation.error.status).send(validation)

  const updateRes = await helperService.updateByField('event', { active: 0 }, 'id', event_id)
  if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)
  res.send({})
}

exports.activateUserRegistration = async (req, res) => {
  const activation = await eventService.activateUserRegistration(req.params.registration_number);
  if(activation.error) return res.status(activation.error.status).send(activation)
  res.status(activation.status).send(activation)
}

exports.rejectParticipantProof = async (req, res) => {
  const rejectRes = await eventService.rejectParticipantProof(req.params.registration_number);
  if(rejectRes.error) return res.status(rejectRes.error.status).send(rejectRes)
  res.status(rejectRes.status).send(rejectRes)
}

exports.extractFinishersInfo = async (req, res) => {
  const event = await helperService.getByField('event', 'id', req.params.event_id, '', ['title'] );
  if(event.error) return res.status(event.error.status).send(event)

  let { title } = event.data;
  const excel = await excelService.extractEventFinishers(req.params.event_id, title)
  if(excel.error) {
    return res.status(excel.error.status).send(excel)
  }
  res.status(excel.status).send(excel)
}

exports.extractParticipants = async (req, res) => {
  const event = await helperService.getByField('event', 'id', req.params.event_id, '', ['title'] );
  if(event.error) return res.status(event.error.status).send(event)

  let { title } = event.data;
  const excel = await excelService.extractEventParticipants(req.params.event_id, title)
  if(excel.error) {
    return res.status(excel.error.status).send(excel)
  }
  res.status(excel.status).send(excel)
}

const setImageRelation = (images = [], eventId, imageList = [], error = []) => {
  if(images.length === 0) return { data: imageList, error };
  let { id, position } = images[0];
  const relation = new ImageRelation({ image_id: id, primary_ref_id: eventId, is_used: 1, position });
  error = [...error, ...relation.error];
  delete relation.error;
  imageList.push(relation);

  images.shift();
  return setImageRelation(images, eventId, imageList, error)
}

const validateEventActivation = async (eventId) => {
  const categories = await helperService.getAllFromTable('id', 'event_category', 'WHERE event_id = ?', [eventId])
  if(categories.error) return categories
  const packages = await helperService.getAllFromTable('id', 'event_package', 'WHERE event_id = ?', [eventId])
  if(packages.error) return packages

  if(categories.total_count === 0 || packages.total_count === 0) return { error: responseMsg().EVENT_ACTIVATION_ERROR }
  return {}
}
