const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response');
const helper = require('../helper');

const Event = function (event){
  this.id = uuidv4()
  this.title = event.title
  this.description = event.description
  this.start_date = event.start_date
  this.end_date = event.end_date
  this.sub_end_date = null
  this.reg_start_date = event.reg_start_date
  this.reg_end_date = event.reg_end_date
  this.active = 0
  this.has_free_package = 0
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.title, self.error, 'title').notEmpty().required()
  new Validation(self.description, self.error, 'description').notEmpty()
  new Validation(self.start_date, self.error, 'start_date').required().date()
  new Validation(self.end_date, self.error, 'end_date').required().date()
  new Validation(self.reg_start_date, self.error, 'reg_start_date').required().date()
  new Validation(self.reg_end_date, self.error, 'reg_end_date').required().date()

  validateDates(self)
  if(self.error.length === 0){
    let date = new Date(self.end_date)
    self.sub_end_date = helper.addDays(date, 3)
    new Validation(self.sub_end_date, self.error, 'sub_end_date').required().date()
  }
}

const validateDates = (self) => {
  if(self.error.length > 0) return

  self.start_date = new Date(self.start_date)
  self.end_date = new Date(self.end_date)
  self.reg_start_date = new Date(self.reg_start_date)
  self.reg_end_date = new Date(self.reg_end_date)
  now = new Date()
  if(now > self.reg_start_date) self.error.push(responseMsg('reg_start_date').DATE_BEFORE_NOW)
  if(self.reg_start_date > self.start_date) self.error.push(responseMsg('reg_start_date', 'start_date').EVENT_REG_DATES_ERROR)
  if(self.reg_end_date <= self.reg_start_date) self.error.push(responseMsg('reg_end_date', 'reg_start_date').END_AFTER_START_ERROR)
  if(now > self.start_date) self.error.push(responseMsg('start_date').DATE_BEFORE_NOW)
  if(self.reg_end_date >= self.end_date) self.error.push(responseMsg('reg_end_date', 'end_date').EVENT_REG_DATES_ERROR)
  if(self.end_date <= self.start_date) self.error.push(responseMsg('end_date', 'start_date').END_AFTER_START_ERROR)
}

module.exports = Event
