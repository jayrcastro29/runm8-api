const Reward = require('../model/reward')
const Validation = require('../helper/validation')

const RewardList = function (rewards, package_id, event_id){
  this.list = []
  this.error = []
  validate(rewards, package_id, event_id, this)
}

const validate = (rewards, package_id, event_id, self) => {
  new Validation(rewards, self.error, 'event.rewards').required().array()
  if(self.error.length > 0) return
  getList(rewards, package_id, event_id, self)
}

const getList = (rewards, package_id, event_id, self) => {
  if(rewards.length === 0) return

  let reward = new Reward(rewards[0], package_id, event_id)
  rewards.shift()
  self.error = [...self.error, ...reward.error]
  delete reward.error;

  self.list.push(reward)
  getList(rewards, package_id, event_id, self)
}

module.exports = RewardList
