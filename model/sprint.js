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
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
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
    computeDuration(self)
    computePacing(self)
  }
}

const computeDuration = (self) => {
  start = new Date(self.started_at)
  end = new Date(self.ended_at)
  if(start.getTime() >= end.getTime()) self.error.push(responseMsg('started_at').START_BEFORE_END_ERROR)
  self.duration = end.getTime() - start.getTime()
}

const computePacing = (self) => {
  let seconds = self.duration / 1000; // convert duration milliseconds to seconds
  let hours = seconds / 3600; // convert seconds to hours
  self.pacing = self.distance / hours;
}

module.exports = Sprint