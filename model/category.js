const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Category = function (category){
  this.id = uuidv4()
  this.event_id = category.event_id
  this.distance = category.distance
  this.description = category.description
  this.type = category.type
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.distance, self.error, 'distance').required().notEmpty()
  new Validation(self.description, self.error, 'description').notEmpty()
  new Validation(self.type, self.error, 'type').required().activityType()
}

module.exports = Category