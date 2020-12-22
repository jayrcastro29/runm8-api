const Validation = require('../helper/validation')

const ClientInfo = function (appClient){
  this.androidVersion = appClient.androidVersion
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.androidVersion, self.error, 'androidVersion').notEmpty().required()
}

module.exports = ClientInfo
