const { v4: uuidv4 } = require('uuid');
const validator = require('validator');
const responseMsg = require('../helper/customMessages')

const Address = function (address){
  this.id = uuidv4()
  this.user_id = address.user_id
  this.address_line = address.address_line || null
  this.city = address.city || null
  this.province = address.province || null
  this.zipcode = address.zipcode || null
  this.error = validate(this)
}

const validate = (self) => {
  let error  = []
  if(self.address_line === null) error.push(responseMsg('address_line').FIELD_REQUIRE)
  if(self.city === null) error.push(responseMsg('city').FIELD_REQUIRE)
  if(self.province === null) error.push(responseMsg('province').FIELD_REQUIRE)
  if(self.zipcode === null){
    error.push(responseMsg('zipcode').FIELD_REQUIRE)
  }else if(!validator.isPostalCode(self.zipcode, 'any')){
    error.push(responseMsg('zipcode').INVALID_ZIPCODE)
  }
  return error
}

module.exports = Address