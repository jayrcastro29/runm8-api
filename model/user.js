const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const bcrypt = require('bcrypt');
const helper = require('../helper');
const responseMsg = require('../helper/response');

const User = function (user){
  this.id = uuidv4()
  this.email = user.email
  this.password = user.password
  this.password_confirmation = user.password_confirmation
  this.active = user.active || 0
  this.role = user.role || 'user'
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    let { password_confirmation, ...withoutPwCon } = this
    return helper.sanitizeObj(withoutPwCon)
  }
  this.validateChangePassword = () => {
    validatePassword(this)
    let { error, password } = this;
    return { error, password, last_password_change_date: new Date() }
  }
}

const validateInsert = (self) => {
  new Validation(self.email, self.error, 'email').required().email()
  new Validation(self.role, self.error, 'role').role()
  validatePassword(self)
  if(self.error.length > 0) return
  hashPassword(self)
}

const hashPassword = (self) => {
  const saltRounds = 10; // make the password stronger
  const salt = bcrypt.genSaltSync(saltRounds);
  const hash = bcrypt.hashSync(self.password, salt);
  self.password = hash
}

const validatePassword = (self) => {
  new Validation(self.password, self.error, 'password').required().password()
  new Validation(self.password_confirmation, self.error, 'password_confirmation').required().notEmpty()
  if(!self.password || !self.password_confirmation) return
  if(self.password !== self.password_confirmation){
    self.error.push(responseMsg('password_confirmation').PASSWORD_NOT_MATCH)
  }
}

module.exports = User
