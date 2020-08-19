const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const EventRegistration = function (event_reg){
  this.id = uuidv4()
  this.user_id = event_reg.user_id
  this.event_id = event_reg.event_id
  this.category_id = event_reg.category_id
  this.registration_number = ''
  this.is_joined = 0
  this.total_distance = 0
  this.total_duration = 0
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.category_id, self.error, 'category_id').required()
}

module.exports = EventRegistration