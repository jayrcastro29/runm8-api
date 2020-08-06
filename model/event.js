const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const Event = function (event){
  this.id = uuidv4()
  this.title = event.title
  this.description = event.description
  this.distances = event.distances
  this.registration_fee = event.registration_fee
  this.start_date = event.start_date
  this.end_date = event.end_date
  this.active = event.active || 1
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.title, self.error, 'title').notEmpty().required()
  new Validation(self.description, self.error, 'description').notEmpty()
  new Validation(self.distances, self.error, 'distances').required().array(1, 5)
  new Validation(self.registration_fee, self.error, 'registration_fee').required().number()
  new Validation(self.start_date, self.error, 'start_date').required().date()
  new Validation(self.end_date, self.error, 'end_date').required().date()
  validateStartEnd(self)
}

const validateStartEnd = (self) => {
  start = new Date(self.start_date)
  end = new Date(self.end_date)
  if(start.getTime() >= end.getTime()) self.error.push(responseMsg('started_at').START_BEFORE_END_ERROR)
}

module.exports = Event
