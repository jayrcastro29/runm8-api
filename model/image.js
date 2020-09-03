const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const Image = function (image, primary_ref_id, secondary_ref_id, type){
  this.id = uuidv4()
  this.primary_ref_id = primary_ref_id
  this.secondary_ref_id = secondary_ref_id || primary_ref_id
  this.type = type
  this.src = image.src
  this.position = image.position || 9999
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.primary_ref_id, self.error, 'primary_ref_id').required().notEmpty()
  new Validation(self.type, self.error, 'type').required().notEmpty()
  if(!['event', 'reward'].includes(self.type)) self.error.push( responseMsg('type').INVALID_OR_NOT_DEFINED )
  new Validation(self.src, self.error, 'src').required().URL()
  new Validation(self.position, self.error, 'position').number()
}

module.exports = Image
