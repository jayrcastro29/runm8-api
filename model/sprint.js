const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const Sprint = function (sprint){
  this.id = uuidv4()
  this.user_id = sprint.user_id
  this.started_at = sprint.started_at
  this.ended_at = sprint.ended_at
  this.start_location = sprint.start_location
  this.end_location = sprint.end_location
  this.distance = sprint.distance
  this.duration = null
  this.pacing = null
  this.saving_type = sprint.saving_type || 'public'
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.started_at, self.error, 'started_at').date().required()
  new Validation(self.ended_at, self.error, 'ended_at').date().required()
  new Validation(self.start_location, self.error, 'start_location').required().latLng()
  new Validation(self.end_location, self.error, 'end_location').required().latLng()
  new Validation(self.distance, self.error, 'distance').required().naturalNumber()
  new Validation(self.saving_type, self.error, 'saving_type').sprintType()

  if(self.error.length === 0){
    self.distance = parseFloat(self.distance)
    computeDuration(self)
    computePacing(self)
  }
}

const computeDuration = (self) => {
  self.started_at = new Date(self.started_at)
  self.ended_at = new Date(self.ended_at)
  if(self.ended_at <= self.started_at) self.error.push(responseMsg('ended_at').END_AFTER_START_ERROR)
  self.duration = self.ended_at.getTime() - self.started_at.getTime()
}

const computePacing = (self) => {
  let seconds = self.duration / 1000; // convert duration milliseconds to seconds
  let hours = seconds / 3600; // convert seconds to hours
  self.pacing = self.distance / hours;
  console.log(self.pacing)
}

module.exports = Sprint