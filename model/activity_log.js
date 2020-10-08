const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const ActivityLog = function (log){
  this.id = uuidv4()
  this.user_id = log.user_id
  this.reference_id = log.reference_id
  this.description = log.description
  this.log_type = log.log_type
  this.is_public = log.is_public === undefined ? 1 : log.is_public
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').notEmpty().required()
  new Validation(self.reference_id, self.error, 'reference_id').notEmpty().required()
  new Validation(self.description, self.error, 'description').notEmpty().required()
  new Validation(self.log_type, self.error, 'log_type').logType().required()
  new Validation(self.is_public, self.error, 'is_public').boolean()
}

module.exports = ActivityLog