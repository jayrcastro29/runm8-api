const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const BankDetail = function (detail){
  this.id = uuidv4()
  this.bank_type_id = detail.bank_type_id
  this.bank_name = detail.bank_name
  this.account_name = detail.account_name
  this.account_number = detail.account_number
  this.active = detail.active || 0
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.bank_type_id, self.error, 'bank_type_id').required().notEmpty()
  new Validation(self.bank_name, self.error, 'bank_name').required().notEmpty()
  new Validation(self.account_name, self.error, 'account_name').required().notEmpty()
  new Validation(self.account_number, self.error, 'account_number').required().notEmpty()
}

module.exports = BankDetail
