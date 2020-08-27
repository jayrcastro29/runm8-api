const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Category = function (category, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.distance = category.distance
  this.badge_url = category.badge_url
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'category.event_id').required().notEmpty()
  new Validation(self.distance, self.error, 'category.distance').required().notEmpty()
  new Validation(self.badge_url, self.error, 'category.badge_url').URL()
}

module.exports = Category