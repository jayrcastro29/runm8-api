const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const BankDetail = function (detail){
  this.id = uuidv4()
  this.name = detail.name
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.name, self.error, 'name').required().notEmpty()
}

module.exports = BankDetail
