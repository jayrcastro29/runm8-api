const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const ImageFile = function (file){
  this.key = uuidv4()
  this.data = file.data
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.key, self.error, 'key').required().notEmpty()
  new Validation(self.data, self.error, 'data').required().dataURI()
}

module.exports = ImageFile
