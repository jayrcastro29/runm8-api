const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const UserPoint = function (userPoint){
  this.id = uuidv4()
  this.user_id = userPoint.user_id
  this.total_accumulated_points = userPoint.point || 0
  this.remaining_points = this.total_accumulated_points
  this.used_points = 0
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required()
}

module.exports = UserPoint
