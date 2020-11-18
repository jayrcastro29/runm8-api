const Reward = require('../model/reward')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const RewardList = function (reward){
  this.list = []
  this.rewards = reward.data
  this.event_id = reward.event_id
  this.event_package_id = reward.event_package_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.rewards, self.error, 'package.rewards').array(0)
  if(self.rewards === undefined || self.rewards.length === 0) return
  if(new Set(self.rewards.map(item => item.name )).size !== self.rewards.length ){
    self.error.push(responseMsg('reward.name').DUPLICATE_VALUE_ERROR)
  }
  getList(self)
}

const getList = (self) => {
  let { event_package_id, event_id, rewards } = self

  if(rewards.length === 0) return
  
  let reward = new Reward({...rewards[0], event_package_id, event_id })
  self.error = [...self.error, ...reward.error]

  self.rewards.shift()
  delete reward.error;
  self.list.push(reward)
  getList(self)
}

module.exports = RewardList
