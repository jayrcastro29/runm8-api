const Validation = require('../helper/validation')

const SocialLogin = function (login){
  this.user_id = login.user_id
  this.provider_key = login.provider_key
  this.provider_type = login.provider_type
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.provider_key, self.error, 'provider_key').required().notEmpty()
  new Validation(self.provider_type, self.error, 'provider_type').required().notEmpty()
}

module.exports = SocialLogin
