const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const helper = require('../helper')

const Race = function (race){
  this.id = uuidv4()
  this.event_registration_id = race.event_registration_id
  this.goal = race.goal
  this.total_distance = 0
  this.total_duration = 0
  this.pacing = 0
  this.is_completed = 0
  this.completed_at = null
  this.type = race.type
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let { goal, error } = this;
    return helper.sanitizeObj({ goal, error })
  }
}

const validateInsert = (self) => {
  new Validation(self.event_registration_id, self.error, 'event_registration_id').required()
  new Validation(self.goal, self.error, 'goal').required().positiveNumber()
  new Validation(self.type, self.error, 'type').required().activityType()
}

const validateUpdate = (self) => {
  new Validation(self.goal, self.error, 'goal').positiveNumber()
  new Validation(self.type, self.error, 'type').activityType()
}

module.exports = Race
