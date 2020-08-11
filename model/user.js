const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const User = function (user){
  this.id = uuidv4()
  this.email = user.email
  this.password = user.password
  this.active = user.active || 0
  this.role = user.role || 'user'
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  this.validateBeforeSave = () => {
    validateInsertParams(this)
    return this
  }
}

const validateInsertParams = (self) => {
  new Validation(self.email, self.error, 'email').required().email()
  new Validation(self.password, self.error, 'password').required().password()
  new Validation(self.role, self.error, 'role').role()
}

module.exports = User
