const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const RunningPoint = function (runningPt){
  this.id = uuidv4()
  this.user_id = runningPt.user_id
  this.last_distance = runningPt.last_distance || 0
  this.distance_threshold = 10
  this.point = 1
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required()
}

module.exports = RunningPoint
