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
  this.avatar_key = person.avatar_key
  this.gender = person.gender ? person.gender.toLowerCase() : undefined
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
    let {id, created_at, avatar_url, avatar_key, ...updateParams} = this;
    return {...this.error, ...helper.sanitizeObj(updateParams)}
  }
  this.uploadAvatar = () => {
    validateAvatar(this)
    let { updated_at, avatar_url, avatar_key, error } = this;
    return { error, updated_at, avatar_url, avatar_key }
  }
}

const validateInsert = (self) => {
  new Validation(self.first_name, self.error, 'first_name' ).required().notEmpty()
  new Validation(self.last_name, self.error, 'last_name' ).required().notEmpty()
  new Validation(self.birthdate, self.error, 'birthdate' ).date().required().legalAge()
  new Validation(self.avatar_url, self.error, 'avatar_url' ).URL()
  new Validation(self.gender, self.error, 'gender').gender().required()
  new Validation(self.mobile_number, self.error, 'mobile_number').mobileNumber().required()
  if(self.error.length > 0) return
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
  new Validation(self.avatar_key, self.error, 'avatar_key' ).required().notEmpty()
}

const initializeAvatar = (self) => {
  if(self.avatar_url === undefined || helper.isEmpty(self.avatar_url) ){
    self.avatar_url = CONSTANTS().DEFAULT_AVATARS[self.gender]
  }
}

module.exports = Person