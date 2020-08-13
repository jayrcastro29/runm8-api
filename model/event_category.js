const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const EventCategory = function (category, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.distance = category.distance
  this.badge_url = category.badge_url
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required().notEmpty()
  new Validation(self.distance, self.error, 'distance').required().notEmpty()
  new Validation(self.badge_url, self.error, 'badge_url').URL()
}

module.exports = EventCategory