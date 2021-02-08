const helper = require('../helper')
const Validation = require('../helper/validation')

const ClientInfo = function (appClient){
  this.android_version = appClient.android_version
  this.ios_version = appClient.ios_version
  this.error = []
  this.validateInsert = () => {
    validateInsert(this)
    return helper.sanitizeObj(this)
  }
  this.validateUpdate = () => {
    validateUpdate(this)
    return helper.sanitizeObj(this)
  }
}

const validateInsert = (self) => {
  new Validation(self.android_version, self.error, 'android_version').notEmpty().required()
  new Validation(self.ios_version, self.error, 'ios_version').notEmpty().required()
}

const validateUpdate = (self) => {
  new Validation(self.android_version, self.error, 'android_version').notEmpty()
  new Validation(self.ios_version, self.error, 'ios_version').notEmpty()
}

module.exports = ClientInfo
