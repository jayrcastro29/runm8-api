const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const { calculateAveragePacing } = require('../helper')
const responseMsg = require('../helper/response')

const SprintSubmission = function (sub){
  this.id = uuidv4()
  this.user_id = sub.user_id
  this.date = sub.date || new Date()
  this.distance = sub.distance
  this.duration = sub.duration
  this.pacing = null;
  this.image_url = sub.image_url
  this.status = sub.status || 'pending'
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.date, self.error, 'date').date().required()
  new Validation(self.distance, self.error, 'distance').required().positiveNumber()
  new Validation(self.duration, self.error, 'duration').required().positiveNumber()
  new Validation(self.image_url, self.error, 'image_url' ).URL().required().notEmpty()
  new Validation(self.status, self.error, 'status' ).sprintSubStatus().required()
  if(self.error.length === 0){
    self.date = new Date(self.date)
    now = new Date()
    if(now > self.date) self.error.push(responseMsg('date').DATE_BEFORE_NOW)
    computePacing(self)
  }
}

const computePacing = (self) => {
  self.distance = parseFloat(self.distance)
  self.duration = parseFloat(self.duration)
  self.pacing = calculateAveragePacing(self.duration, self.distance)
}

module.exports = SprintSubmission