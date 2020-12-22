const Validation = require('../helper/validation')

const ClientInfo = function (appClient){
  this.version = appClient.version
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.version, self.error, 'version').notEmpty().required()
}

module.exports = ClientInfo
