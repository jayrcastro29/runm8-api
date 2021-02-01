const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Badge = function (badge){
  this.id = uuidv4()
  this.user_id = badge.user_id
  this.reference_id = badge.reference_id
  this.race_id = badge.race_id
  this.name = badge.name
  this.image_url = badge.image_url
  this.badge_type = badge.badge_type
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required()
  new Validation(self.reference_id, self.error, 'reference_id').required()
  new Validation(self.race_id, self.error, 'race_id').required()
  new Validation(self.image_url, self.error, 'image_url').required()
  new Validation(self.badge_type, self.error, 'badge_type').required().badgeType();
}

module.exports = Badge