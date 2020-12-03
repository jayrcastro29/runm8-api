const Validation = require('../helper/validation')

const ImageRelation = function (image){
  this.image_id = image.image_id
  this.primary_ref_id = image.primary_ref_id
  this.secondary_ref_id = image.secondary_ref_id || image.primary_ref_id
  this.position = image.position || 9999
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.image_id, self.error, 'image_id').required().notEmpty()
  new Validation(self.primary_ref_id, self.error, 'primary_ref_id').required().notEmpty()
  new Validation(self.position, self.error, 'position').number()
}

module.exports = ImageRelation
