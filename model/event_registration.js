const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const EventRegistration = function (event_reg){
  this.id = uuidv4()
  this.user_id = event_reg.user_id
  this.event_id = event_reg.event_id
  this.is_joined = event_reg.is_joined || 1
  this.registration_number = event_reg.registration_number
  this.selected_category = event_reg.selected_category
  this.total_distance = 0
  this.total_duration = 0
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.is_joined, self.error, 'is_joined').boolean()
  new Validation(self.selected_category, self.error, 'selected_category').required()
  new Validation(self.registration_number, self.error, 'registration_number').required()
  new Validation(self.total_distance, self.error, 'total_distance').required().naturalNumber()
  new Validation(self.total_duration, self.error, 'total_duration').required().naturalNumber()
}

module.exports = EventRegistration