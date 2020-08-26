const Package = require('../model/package')
const Validation = require('../helper/validation')
const RewardList = require('../model/reward_list')
const responseMsg = require('../helper/response')

const PackageList = function (packages, event_id){
  this.list = []
  this.error = []
  this.rewards = []
  validate(packages, event_id, this)
}

const validate = (packages, event_id, self) => {
  new Validation(packages, self.error, 'event.packages').required().array()
  if(self.error.length > 0) return
  getPackageList(packages, event_id, self)
  if(new Set(self.list.map(item => item.name )).size !== self.list.length ){
    self.error.push(responseMsg('package.name').DUPLICATE_VALUE_ERROR)
  }
}

const getPackageList = (packages, event_id, self) => {
  if (packages.length === 0) return

  let package = new Package(packages[0], event_id)
  getRewardList(packages[0], package.id, event_id, self)
  packages.shift()
  self.error = [...self.error, ...package.error]
  delete package.error;

  self.list.push(package)
  getPackageList(packages, event_id, self)
}

const getRewardList = (currentPackage, package_id, event_id, self) => {
  let rewards = new RewardList(currentPackage.rewards, package_id, event_id)
  self.error = [...self.error, ...rewards.error]

  delete rewards.error
  self.rewards = [...self.rewards, ...rewards.list ]
}

module.exports = PackageList
