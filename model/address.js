const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const helper = require('../helper')

const Address = function (address){
  this.id = uuidv4()
  this.user_id = address.user_id
  this.address_line = address.address_line
  this.city = address.city
  this.province = address.province
  this.zipcode = address.zipcode
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this);
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    let {id, updated_at, ...updateParams} = this;
    return {...this.error, ...helper.sanitizeObj(updateParams)}
  }
}

const validateInsert = (self) => {
  new Validation(self.address_line, self.error, 'address_line').notEmpty().required()
  new Validation(self.city, self.error, 'city').notEmpty().required()
  new Validation(self.province, self.error, 'province').notEmpty().required()
  new Validation(self.zipcode, self.error, 'zipcode').zipcode().required()
}

const validateUpdate = (self) => {
  new Validation(self.address_line, self.error, 'address_line').notEmpty()
  new Validation(self.city, self.error, 'city').notEmpty()
  new Validation(self.province, self.error, 'province').notEmpty()
  new Validation(self.zipcode, self.error, 'zipcode').zipcode()
}

module.exports = Address