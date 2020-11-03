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
  this.active = user.active
  this.role = user.role
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    let { password_confirmation, ...withoutPwCon } = this
    return helper.sanitizeObj(withoutPwCon)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let { id, created_at, password, password_confirmation, ...updateParams } = this;
    return helper.sanitizeObj(updateParams)
  }
  this.validateChangePassword = () => {
    validatePassword(this)
    let { error, password } = this;
    return { error, password, last_password_change_date: new Date() }
  }
}

const validateInsert = (self) => {
  self.role = self.role || 'user'
  self.role = self.active !== undefined ? self.active : 'user'

  new Validation(self.email, self.error, 'email').required().email()
  new Validation(self.role, self.error, 'role').role()
  new Validation(self.active, self.error, 'active').boolean()
  validatePassword(self)
  if(self.error.length > 0) return
  hashPassword(self)
}

const validateUpdate = (self) => {
  new Validation(self.email, self.error, 'email').email()
  new Validation(self.role, self.error, 'role').role()
  new Validation(self.active, self.error, 'active').boolean()
}

const validatePassword = (self) => {
  new Validation(self.password, self.error, 'password').required().password()
  new Validation(self.password_confirmation, self.error, 'password_confirmation').required().notEmpty()
  if(!self.password || !self.password_confirmation) return
  if(self.password !== self.password_confirmation){
    self.error.push(responseMsg('password_confirmation').PASSWORD_NOT_MATCH)
  }
  hashPassword(self)
}

const hashPassword = (self) => {
  const saltRounds = 10; // make the password stronger
  const salt = bcrypt.genSaltSync(saltRounds);
  const hash = bcrypt.hashSync(self.password, salt);
  self.password = hash
}

module.exports = User
