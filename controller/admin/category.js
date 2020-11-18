const categoryService = require('../../services/admin/categoryService')
const adminEventService = require('../../services/admin/eventService')
const ImageFile = require('../../model/image_file')
const Validation = require('../../helper/validation');
const pool = require('../../config/db');
const responseMsg = require('../../helper/response')

exports.createEventCategory = async (req, res) => {
  const event = await adminEventService.getEventById(req.params.id);
  if(event.error) return res.status(event.error.status).send(event);

  const badgeFile = new ImageFile({ path: 'event_badge', data: req.body.badge })
  let errors = badgeFile.error
  delete badgeFile.error
  new Validation(req.body.distance, errors, 'distance').required().positiveNumber()

  if(errors.length > 0) return res.status(422).send({ error: errors, status: 422 });

  const isUnique = await checkCategoryDistanceUniqueness(req.params.id, req.body.distance);
  if(isUnique.error) return res.status(isUnique.status).send(isUnique);
  if(!isUnique) return res.status(422).send({ error: responseMsg('distance').DUPLICATE_VALUE_ERROR })

  const categoryRes = await categoryService.saveCategory(req.params.id, req.body.distance, badgeFile)
  res.send(categoryRes)
}

const checkCategoryDistanceUniqueness = async (eventId, distance) => {
  try {
    const data = await pool.query('SELECT COUNT(*) as count FROM event_category WHERE event_id = ? AND distance = ?;', [eventId, distance])
    return data[0].count === 0
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}
