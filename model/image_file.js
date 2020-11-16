const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const CONSTANTS = require('../helper/constants')

const ImageFile = function (file){
  this.path = CONSTANTS().FILE_PATHS[file.path]
  this.key = `${this.path}/${new Date().getTime()}_${uuidv4()}.jpg`
  this.data = file.data
  this.position = file.position || 999
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.key, self.error, 'key').required().notEmpty()
  new Validation(self.data, self.error, 'data').required().dataURI()
  new Validation(self.path, self.error, 'path').required().imagePath()
}

module.exports = ImageFile
