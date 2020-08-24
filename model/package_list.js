const Package = require('../model/package')
const Validation = require('../helper/validation')
const RewardList = require('../model/reward_list')
const responseMsg = require('../helper/response')

const PackageList = function (params){
  this.list = []
  this.error = []
  this.rewards = []
  validate(params, this)
}

const validate = (params, self) => {
  new Validation(params.packages, self.error, 'event.packages').required().array()
  if(self.error.length > 0) return
  getPackageList(params, self)
  if(new Set(self.list.map(item => item.name )).size !== self.list.length ){
    self.error.push(responseMsg('package.name').DUPLICATE_VALUE_ERROR)
  }
}

const getPackageList = (params, self) => {
  if (params.packages.length === 0) return

  let package = new Package(params.packages[0], params.event_id)
  getRewardList(self, params.packages[0], package.id)
  params.packages.shift()
  self.error = [...self.error, ...package.error]
  delete package.error;

  self.list.push(package)
  getPackageList(params, self)
}

const getRewardList = (self, currentPackage, package_id) => {
  let rewards = new RewardList({...currentPackage, package_id })
  self.error = [...self.error, ...rewards.error]

  delete rewards.error
  self.rewards = [...self.rewards, ...rewards.list ]
}

module.exports = PackageList
