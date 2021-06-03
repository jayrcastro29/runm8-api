const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const { calculateAveragePacing } = require('../helper')
const responseMsg = require('../helper/response')

const SprintSubmission = function (sub){
  this.id = uuidv4()
  this.user_id = sub.user_id
  this.distance = sub.distance
  this.duration = sub.duration
  this.pacing = null;
  this.image_url = sub.image_url
  this.run_date = sub.run_date
  this.status = sub.status || 'pending'
  this.remark = ''
  this.activity_type = sub.activity_type
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validate = () => {
    validate(this);
    return this;
  }
  this.validateImage = () => {
    let { error, image_url } = this;
    new Validation(image_url, error, 'image_url' ).URL().required().notEmpty()
    return { error, image_url }
  }
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.distance, self.error, 'distance').required().positiveNumber()
  new Validation(self.duration, self.error, 'duration').required().positiveNumber()
  new Validation(self.status, self.error, 'status' ).sprintSubStatus().required()
  new Validation(self.run_date, self.error, 'run_date').date().required()
  new Validation(self.activity_type, self.error, 'activity_type').required().activityType()

  if(self.error.length === 0){
    self.run_date = new Date(self.run_date)
    computePacing(self)
  }
}

const computePacing = (self) => {
  self.distance = parseFloat(self.distance)
  self.duration = parseFloat(self.duration)
  self.pacing = calculateAveragePacing(self.duration, self.distance)
}

module.exports = SprintSubmission