const Validation = require('../helper/validation')

const UserDevice = function (device){
  this.id = device.id
  this.token = device.token
  this.user_id = device.user_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.id, self.error, 'id').required().notEmpty()
  new Validation(self.token, self.error, 'token').required().notEmpty()
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
}

module.exports = UserDevice
