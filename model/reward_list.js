const Reward = require('../model/reward')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const RewardList = function (package){
  this.list = []
  this.rewards = package.rewards
  this.event_id = package.event_id
  this.package_id = package.id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.rewards, self.error, 'package.rewards').required().array(1)
  if(self.rewards === undefined || self.rewards.length === 0) return
  if(new Set(self.rewards.map(item => item.name )).size !== self.rewards.length ){
    self.error.push(responseMsg('reward.name').DUPLICATE_VALUE_ERROR)
  }
  getList(self)
}

const getList = (self) => {
  if(self.rewards.length === 0) return

  let reward = new Reward(self.rewards[0], self.package_id, self.event_id)
  self.error = [...self.error, ...reward.error]

  self.rewards.shift()
  delete reward.error;
  self.list.push(reward)
  getList(self)
}

module.exports = RewardList
