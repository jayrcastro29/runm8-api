const Validation = require('../helper/validation')

const PaymentProof = function (payment){
  this.user_id = payment.user_id
  this.event_registration_id = payment.event_registration_id
  this.is_rejected = 0
  this.image_url = payment.image_url
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.event_registration_id, self.error, 'event_registration_id').required().notEmpty()
  new Validation(self.image_url, self.error, 'image_url').required().URL()
}

module.exports = PaymentProof
