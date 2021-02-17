const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const helper = require('../helper')
const CONSTANTS = require('../helper/constants')

const Person = function (person){
  this.id = uuidv4()
  this.user_id = person.user_id
  this.first_name = person.first_name
  this.last_name = person.last_name
  this.birthdate = person.birthdate
  this.avatar_url = person.avatar_url
  this.gender = person.gender
  this.mobile_number = person.mobile_number
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let {id, created_at, avatar_url, ...updateParams} = this;
    return {...this.error, ...helper.sanitizeObj(updateParams)}
  }
  this.validateAvatar = () => {
    validateAvatar(this)
    let { updated_at, avatar_url, error } = this;
    return { error, updated_at, avatar_url }
  }
}

const validateInsert = (self) => {
  new Validation(self.first_name, self.error, 'first_name' ).required().notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).required().notEmpty()
  new Validation(self.birthdate, self.error, 'birthdate' ).date().legalAge()
  new Validation(self.avatar_url, self.error, 'avatar_url' ).URL()
  new Validation(self.gender, self.error, 'gender').gender()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber().required()
  if(self.error.length > 0) return
  self.birthdate = self.birthdate || null
  self.gender = self.gender ? self.gender.toLowerCase() : null
  initializeAvatar(self)
}

const validateUpdate = (self) => {
  new Validation(self.first_name, self.error, 'first_name' ).notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).notEmpty()
  new Validation(self.birthdate, self.error, 'birthdate' ).date().legalAge()
  new Validation(self.gender, self.error, 'gender').gender()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber()
}

const validateAvatar = (self) => {
  new Validation(self.avatar_url, self.error, 'avatar_url' ).required().URL()
}

const initializeAvatar = (self) => {
  if(self.avatar_url === undefined || helper.isEmpty(self.avatar_url) ){
    let gender = self.gender ? self.gender : 'undisclosed'
    self.avatar_url = CONSTANTS().DEFAULT_AVATARS[gender]
  }
}

module.exports = Person