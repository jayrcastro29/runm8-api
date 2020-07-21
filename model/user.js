const pool = require('../config/db')
const bcrypt = require('bcrypt');
const customValidator = require('../helper/customValidator')
const { v4: uuidv4 } = require('uuid');
const validator = require('validator');

const User = function (user){
  this.id = uuidv4()
  this.email = user.email || ''
  this.password = user.password || ''
  this.errors = validate(this)
}

User.create = async function (newUser) {
  newUser.password = hashPassword(newUser.password)
  let { errors, ...userParams } = newUser;
  try {
    let response = await pool.query('INSERT INTO user SET ?', userParams )
    return { success: true, response }
  } catch (error) {
    return { success: false, error: error.sqlMessage }
  }
}

const hashPassword = function (password) {
  const saltRounds = 10; // make the password stronger
  const salt = bcrypt.genSaltSync(saltRounds);
  const hash = bcrypt.hashSync(password, salt);
  return hash
}

const validate = function (self) {
  let errors = {}
  if(!validator.isEmail(self.email)){
    errors.email = 'Valid email is required.'
  }
  if(!customValidator.isPassword(self.password)){
    errors.password = 'Password should be atleast 8 characters long, has atleast one uppercase and lowercase letter, a number and a special character.'
  }
  return errors
}

module.exports = User