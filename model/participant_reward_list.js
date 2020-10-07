const Validation = require('../helper/validation')
const ParticipantReward = require('./participant_reward')
const responseMsg = require('../helper/response')

const ParticipantRewardList = function (rewards){
  this.list = []
  this.rewards = rewards.list
  this.participant_id = rewards.participant_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.rewards, self.error, 'event.rewards').required().array(1)
  if(self.rewards === undefined || self.rewards.length === 0) return
  if(new Set(self.rewards.map(item => item.reward_id )).size !== self.rewards.length ){
    self.error.push(responseMsg('rewards.reward_id').DUPLICATE_VALUE_ERROR)
  }
  getParticipantRewardList(self)
}

const getParticipantRewardList = (self) => {
  if (self.rewards.length === 0) return

  let package = new ParticipantReward(Object.assign({}, self.rewards[0], { participant_id: self.participant_id } ))
  self.error = [...self.error, ...package.error]

  delete package.error;
  self.list.push(package)
  self.rewards.shift()
  getParticipantRewardList(self)
}

module.exports = ParticipantRewardList
