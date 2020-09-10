const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Participant = function (participant){
  this.id = uuidv4()
  this.event_registration_id = participant.event_registration_id
  this.first_name = participant.first_name
  this.last_name = participant.last_name
  this.mobile_number = participant.mobile_number
  this.email = participant.email
  this.address_line = participant.address_line
  this.city = participant.city
  this.zipcode = participant.zipcode
  this.province = participant.province
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_registration_id, self.error, 'event_registration_id' ).required()
  new Validation(self.first_name, self.error, 'first_name' ).required().notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).required().notEmpty()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber().required()
  new Validation(self.email, self.error, 'email').email().required()
  new Validation(self.address_line, self.error, 'address_line').notEmpty().required()
  new Validation(self.city, self.error, 'city').notEmpty().required()
  new Validation(self.province, self.error, 'province').notEmpty().required()
  new Validation(self.zipcode, self.error, 'zipcode').zipcode().required()
}

module.exports = Participant