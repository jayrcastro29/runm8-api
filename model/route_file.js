const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const CONSTANTS = require('../helper/constants')

const RouteFile = function (file){
  this.path = CONSTANTS().FILE_PATHS['']
  this.key = `${this.path}/${new Date().getTime()}_${uuidv4()}.json`
  this.data = file.data
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.key, self.error, 'key').required().notEmpty()
  new Validation(self.data, self.error, 'data').required().dataURI()
  new Validation(self.path, self.error, 'type').required().imagePath()
}

module.exports = RouteFile
