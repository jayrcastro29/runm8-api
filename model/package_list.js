const Package = require('./package')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const PackageList = function (packages){
  this.list = []
  this.packages = packages.list
  this.event_id = packages.event_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.packages, self.error, 'event.packages').required().array(1)
  if(self.packages === undefined || self.packages.length === 0) return
  getPackageList(self)
  if(new Set(self.list.map(item => item.name )).size !== self.list.length ){
    self.error.push(responseMsg('package.name').DUPLICATE_VALUE_ERROR)
  }
}

const getPackageList = (self) => {
  if (self.packages.length === 0) return

  let package = new Package(Object.assign({}, self.packages[0]), self.event_id)
  self.error = [...self.error, ...package.error]

  delete package.error;
  self.list.push(package)
  self.packages.shift()
  getPackageList(self)
}

module.exports = PackageList
