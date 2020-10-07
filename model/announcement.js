const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Announcement = function (announcement){
  this.id = uuidv4()
  this.subject = announcement.subject
  this.image_url = announcement.image_url
  this.active = announcement.active >= 0 ? announcement.active : 1
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.subject, self.error, 'subject').notEmpty().required()
  new Validation(self.image_url, self.error, 'image_url').URL().required()
}

module.exports = Announcement
