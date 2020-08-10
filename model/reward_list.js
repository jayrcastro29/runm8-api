const Reward = require('../model/reward')

const RewardList = function (params){
  this.list = []
  this.error = []
  getList(params, this)
}

const getList = (params, self) => {
  if(params.rewards.length === 0) return

  let reward = new Reward(params.rewards[0], params.event_id)
  params.rewards.shift()
  self.error = [...self.error, ...reward.error]
  delete reward.error;

  self.list.push(reward)
  getList(params, self)
}

module.exports = RewardList
