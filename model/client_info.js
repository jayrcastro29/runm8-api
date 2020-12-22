const Validation = require('../helper/validation')

const ClientInfo = function (appClient){
  this.android_version = appClient.android_version
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.android_version, self.error, 'android_version').notEmpty().required()
}

module.exports = ClientInfo
