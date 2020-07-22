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

validate = function (self) {
  let error = []
  if(self.email === null){
    error.push(responseMsg('Email').FIELD_REQUIRE)
  } else if (!validator.isEmail(self.email)){
    error.push(responseMsg('Email').INVALID_EMAIL)
  }
  if(self.password === null){
    error.push(responseMsg('Password').FIELD_REQUIRE)
  } else if (!helper.isPassword(self.password)) {
    error.push(responseMsg('Password').INVALID_PASSWORD)
  }
  return error
}

module.exports = User