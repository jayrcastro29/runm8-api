const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')
const helper = require('../helper')

const PaymentDetail = function (payment){
  this.id = uuidv4()
  this.event_registration_id = payment.event_registration_id
  this.registration_fee = payment.registration_fee
  this.discount = payment.discount || 0
  this.voucher_id = payment.voucher_id || ''
  this.total_fee = 0
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    computeTotal(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    computeTotal(this)
    let { id, event_registration_id, created_at, ...updateParams } = this;
    return helper.sanitizeObj(updateParams)
  }
}

const validateInsert = (self) => {
  self.registration_fee = self.registration_fee || 0

  new Validation(self.registration_fee, self.error, 'registration_fee' ).required().naturalNumber()
  new Validation(self.discount, self.error, 'discount' ).required().naturalNumber()
  new Validation(self.event_registration_id, self.error, 'event_registration_id').required().notEmpty()
}

const validateUpdate = (self) => {
  new Validation(self.registration_fee, self.error, 'registration_fee' ).naturalNumber()
  new Validation(self.discount, self.error, 'discount' ).naturalNumber()
}

const computeTotal = (self) => {
  if(self.error.length > 0 || self.registration_fee === 0) return
  self.total_fee = self.registration_fee - self.discount;
}

module.exports = PaymentDetail