const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const EventRegistration = function (event_reg){
  this.id = uuidv4()
  this.user_id = event_reg.user_id
  this.event_id = event_reg.event_id
  this.event_category_id = event_reg.category_id
  this.event_package_id = event_reg.package_id
  this.payment_detail_id = event_reg.payment_detail_id
  this.is_registered = event_reg.is_registered || 0 
  this.registration_number = generateRegNumber(this.event_id)
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.event_category_id, self.error, 'event_category_id').required().notEmpty()
  new Validation(self.event_package_id, self.error, 'event_package_id').required().notEmpty()
  new Validation(self.payment_detail_id, self.error, 'payment_detail_id').required().notEmpty()
}

const generateRegNumber = (eventId) => {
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