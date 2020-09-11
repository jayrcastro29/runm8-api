const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const EventRegistration = function (event_reg){
  this.id = uuidv4()
  this.user_id = event_reg.user_id
  this.event_id = event_reg.event_id
  this.event_category_id = event_reg.category_id
  this.event_package_id = event_reg.package_id
  this.is_registered = 0
  this.registration_number = ''
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.event_category_id, self.error, 'event_category_id').required()
  new Validation(self.event_package_id, self.error, 'event_package_id').required()
}

module.exports = EventRegistration