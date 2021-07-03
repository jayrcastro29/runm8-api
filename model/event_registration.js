const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const helper = require('../helper');
const responseMsg = require('../helper/response')

const EventRegistration = function (event_reg){
  this.id = uuidv4()
  this.user_id = event_reg.user_id
  this.event_id = event_reg.event_id
  this.run_category_id = event_reg.run_category_id || null
  this.ride_category_id = event_reg.ride_category_id || null
  this.event_package_id = event_reg.package_id
  this.is_registered = event_reg.is_registered || 0
  this.registration_number = generateRegNumber(this.event_id)
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let { id, user_id, event_id, registration_number, created_at, ...updateParams } = this;
    return helper.sanitizeObj(updateParams)
  }
}

const validateInsert = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  if(!self.run_category_id && !self.ride_category_id){
    self.error.push(responseMsg('Atleast one category').FIELD_REQUIRE)
  }else{
    if(self.run_category_id) new Validation(self.run_category_id, self.error, 'run_category_id').notEmpty()
    if(self.ride_category_id) new Validation(self.ride_category_id, self.error, 'ride_category_id').notEmpty()
  }
  new Validation(self.event_package_id, self.error, 'event_package_id').required().notEmpty()
}

const validateUpdate = (self) => {
  if(!self.run_category_id && !self.ride_category_id){
    self.error.push(responseMsg('Atleast one category').FIELD_REQUIRE)
  }else{
    if(self.run_category_id) new Validation(self.run_category_id, self.error, 'run_category_id').notEmpty()
    if(self.run_category_id) new Validation(self.ride_category_id, self.error, 'ride_category_id').notEmpty()
  }
  new Validation(self.event_package_id, self.error, 'event_package_id').required().notEmpty()
}

const generateRegNumber = (eventId) => {
  if(!eventId) return ''
  const suffix = generateRegCode(7)
  const regNumber = `${eventId.slice(0,8)}-${suffix}`.toUpperCase();
  return regNumber
}

const generateRegCode = (length) => {
	let result = '';
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	const charactersLength = characters.length;
	for ( let i = 0; i < length; i++ ) {
		result += characters.charAt(Math.floor(Math.random() * charactersLength));
	}
	return result;
}

module.exports = EventRegistration