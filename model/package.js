const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Package = function (package, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.name = package.name
  this.package_fee = package.package_fee
  this.position = package.position || 9999
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'package.event_id').required()
  new Validation(self.name, self.error, 'package.name').required().notEmpty()
  new Validation(self.package_fee, self.error, 'package.package_fee').naturalNumber().required()
  new Validation(self.position, self.error, 'package.position').number()
}

module.exports = Package
