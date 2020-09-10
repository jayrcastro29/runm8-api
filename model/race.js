const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Race = function (race){
  this.id = uuidv4()
  this.event_registration_id = race.event_registration_id
  this.total_distance = 0
  this.total_duration = 0
  this.pacing = 0
  this.is_completed = 0
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_registration_id, self.error, 'event_registration_id').required()
  new Validation(self.event_id, self.error, 'event_id').required()
}

module.exports = Race
