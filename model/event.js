const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const Event = function (event){
  this.id = uuidv4()
  this.title = event.title
  this.description = event.description
  this.registration_fee = event.registration_fee || 0
  this.start_date = event.start_date
  this.end_date = event.end_date
  this.reg_start_date = event.reg_start_date
  this.reg_end_date = event.reg_end_date
  this.active = event.active === undefined ? 1 : event.active
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.title, self.error, 'title').notEmpty().required()
  new Validation(self.description, self.error, 'description').notEmpty()
  new Validation(self.registration_fee, self.error, 'registration_fee').required().naturalNumber()
  new Validation(self.start_date, self.error, 'start_date').required().date()
  new Validation(self.end_date, self.error, 'end_date').required().date()
  new Validation(self.reg_start_date, self.error, 'reg_start_date').required().date()
  new Validation(self.reg_end_date, self.error, 'reg_end_date').required().date()
  validateDates(self)
}

const validateDates = (self) => {
  start = new Date(self.start_date)
  end = new Date(self.end_date)
  reg_start = new Date(self.reg_start_date)
  reg_end = new Date(self.reg_end_date)
  now = new Date()
  if(now > reg_start) self.error.push(responseMsg('reg_start_date').DATE_BEFORE_NOW)
  if(now > start) self.error.push(responseMsg('start_date').DATE_BEFORE_NOW)
  if(reg_end <= reg_start) self.error.push(responseMsg('reg_end_date').END_AFTER_START_ERROR)
  if(reg_start >= start) self.error.push(responseMsg('reg_start_date').EVENT_REG_DATES_ERROR)
  if(reg_end >= start) self.error.push(responseMsg('reg_end_date').EVENT_REG_DATES_ERROR)
  if(end <= start) self.error.push(responseMsg('end_date').END_AFTER_START_ERROR)
}

module.exports = Event
