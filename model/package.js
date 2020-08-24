const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Package = function (package, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.name = package.name
  this.package_fee = package.package_fee
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_id, self.error, 'event_id').required()
  new Validation(self.name, self.error, 'name').required().notEmpty()
  new Validation(self.package_fee, self.error, 'package_fee').naturalNumber().required()
}

module.exports = Package
