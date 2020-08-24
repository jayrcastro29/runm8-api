const Reward = require('../model/reward')
const Validation = require('../helper/validation')

const RewardList = function (params){
  this.list = []
  this.error = []
  validate(params, this)
}

const validate = (params, self) => {
  new Validation(params.rewards, self.error, 'event.rewards').required().array()
  if(self.error.length > 0) return
  getList(params, self)
}

const getList = (params, self) => {
  if(params.rewards.length === 0) return

  let reward = new Reward(params.rewards[0], params.package_id)
  params.rewards.shift()
  self.error = [...self.error, ...reward.error]
  delete reward.error;

  self.list.push(reward)
  getList(params, self)
}

module.exports = RewardList
