const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')
const { calculateAveragePacing } = require('../helper')

const Sprint = function (sprint){
  this.id = uuidv4()
  this.user_id = sprint.user_id
  this.started_at = sprint.started_at
  this.ended_at = sprint.ended_at
  this.distance = sprint.distance
  this.duration = sprint.duration
  this.type = sprint.type
  this.activity_type = sprint.activity_type
  this.pacing = null
  this.is_public = sprint.is_public === undefined ? 1 : sprint.is_public // this is for activity log, should be deleted after
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.started_at, self.error, 'started_at').date().required()
  new Validation(self.ended_at, self.error, 'ended_at').date().required()
  new Validation(self.distance, self.error, 'distance').required().positiveNumber()
  new Validation(self.duration, self.error, 'duration').required().positiveNumber()
  new Validation(self.type, self.error, 'type').required().sprintType()
  new Validation(self.activity_type, self.error, 'activity_type').required().activityType()
  new Validation(self.is_public, self.error, 'is_public').boolean()

  if(self.activity_type === 'ride' && self.type === 'indoor'){
    self.error.push(responseMsg().INVALID_SPRINT_TYPE_WITH_ACTIVITY_TYPE)
  }

  if(self.error.length === 0){
    computePacing(self)
    validateStartEnd(self)
  }
}

const validateStartEnd = (self) => {
  self.started_at = new Date(self.started_at)
  self.ended_at = new Date(self.ended_at)
  if(self.ended_at < self.started_at) self.error.push(responseMsg('ended_at').END_AFTER_START_ERROR)
}

const computePacing = (self) => {
  self.distance = parseFloat(self.distance)
  self.duration = parseFloat(self.duration)
  self.pacing = calculateAveragePacing(self.duration, self.distance)
}

module.exports = Sprint