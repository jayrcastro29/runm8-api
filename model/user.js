const { v4: uuidv4 } = require('uuid');
const helper = require('../helper')
const validator = require('validator');
const responseMsg = require('../helper/customMessages')

const User = function (user){
  this.id = uuidv4()
  this.email = user.email || null
  this.password = user.password || null
  this.error = validate(this)
}

const validate = (self) => {
  let error = []
  if(self.email === null){
    error.push(responseMsg('email').FIELD_REQUIRE)
  } else if (!validator.isEmail(self.email)){
    error.push(responseMsg('email').INVALID_EMAIL)
  }
  if(self.password === null){
    error.push(responseMsg('password').FIELD_REQUIRE)
  } else if (!helper.isPassword(self.password)) {
    error.push(responseMsg('password').INVALID_PASSWORD)
  }
  return error
}

module.exports = User