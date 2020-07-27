const { v4: uuidv4 } = require('uuid');
const helper = require('../helper')
const responseMsg = require('../helper/customMessages')

const Person = function (person){
  this.id = uuidv4()
  console.log(this)
  this.user_id = person.user_id
  this.first_name = person.first_name || null
  this.last_name = person.last_name || null
  this.birthdate = person.birthdate || null
  this.avatar_url = person.avatar_url || null
  this.gender = genderEnum(person.gender)
  this.error = validate(this)
}

const validate = (self) => {
  let error  = []
  if(self.first_name === null) error.push(responseMsg('first_name').FIELD_REQUIRE)
  if(self.last_name === null) error.push(responseMsg('last_name').FIELD_REQUIRE)
  if(self.birthdate === null){
    error.push(responseMsg('birthdate').FIELD_REQUIRE)
  }else if(!helper.isValidBirthdate(self.birthdate)){
    console.log(helper.isValidBirthdate(self.birthdate))
    error.push(responseMsg('birthdate').INVALID_BIRTHDATE)
  }
  if(self.gender === null){
    error.push(responseMsg('gender').INVALID_GENDER)
  }
  if(self.avatar_url && !helper.isUrl(self.avatar_url)) error.push(responseMsg('avatar_url').INVALID_AVATAR_URL)
  return error
}

const genderEnum = (gender) => {
  if(!gender) return null
  const defGender = ['male', 'female']
  if(typeof gender == 'number'){
    console.log(gender, 'number')
    return gender
  }
  let index = defGender.findIndex((sex) => sex == gender.toLowerCase() )
  console.log(index)
  if(index == -1) return null
  return index
}

module.exports = Person