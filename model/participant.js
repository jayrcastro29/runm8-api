const { v4: uuidv4 } = require('uuid');
const helper = require('../helper');
const Validation = require('../helper/validation')

const Participant = function (participant){
  this.id = uuidv4()
  this.event_registration_id = participant.event_registration_id
  this.first_name = participant.first_name
  this.last_name = participant.last_name
  this.mobile_number = participant.mobile_number
  this.email = participant.email
  this.address_line = participant.address_line
  this.barangay = participant.barangay
  this.city = participant.city
  this.zipcode = participant.zipcode
  this.province = participant.province
  this.country = participant.country
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let { id, event_registration_id, created_at, ...updateParams } = this;
    return helper.sanitizeObj(updateParams)
  }
}

const validateInsert = (self) => {
  new Validation(self.event_registration_id, self.error, 'event_registration_id' ).required()
  new Validation(self.first_name, self.error, 'first_name' ).required().notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).required().notEmpty()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber().required()
  new Validation(self.email, self.error, 'email').email().required()
  new Validation(self.address_line, self.error, 'address_line').notEmpty().required()
  new Validation(self.barangay, self.error, 'barangay').notEmpty().required()
  new Validation(self.city, self.error, 'city').notEmpty().required()
  new Validation(self.province, self.error, 'province').notEmpty().required()
  new Validation(self.zipcode, self.error, 'zipcode').zipcode().required()
  new Validation(self.country, self.error, 'country').required().notEmpty()
}

const validateUpdate = (self) => {
  new Validation(self.first_name, self.error, 'first_name' ).notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).notEmpty()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber()
  new Validation(self.email, self.error, 'email').email()
  new Validation(self.address_line, self.error, 'address_line').notEmpty()
  new Validation(self.barangay, self.error, 'barangay').notEmpty()
  new Validation(self.city, self.error, 'city').notEmpty()
  new Validation(self.province, self.error, 'province').notEmpty()
  new Validation(self.zipcode, self.error, 'zipcode').zipcode()
  new Validation(self.country, self.error, 'country').notEmpty()
}

module.exports = Participant