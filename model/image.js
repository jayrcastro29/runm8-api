const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')
const CONSTANTS = require('../helper/constants')

const Image = function (image){
  this.id = uuidv4()
  this.src = image.src
  this.type = image.type
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.src, self.error, 'src').required().URL()
  new Validation(self.type, self.error, 'type').required().notEmpty()
  if(!Object.keys(CONSTANTS().FILE_PATHS).includes(self.type)) self.error.push( responseMsg('type').INVALID_OR_NOT_DEFINED )
}

module.exports = Image
