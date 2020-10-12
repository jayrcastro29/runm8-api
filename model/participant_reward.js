const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const ParticipantReward = function (reward){
  this.id = uuidv4()
  this.participant_id = reward.participant_id
  this.reward_id = reward.reward_id
  this.attributes = reward.attributes || {}
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.participant_id, self.error, 'participant_id' ).required().notEmpty()
  new Validation(self.reward_id, self.error, 'reward_id').notEmpty().required()
  new Validation(self.attributes, self.error, 'attributes').object()

  if(self.error.length > 0) return
  if(self.attributes){
    if(typeof self.attributes !== 'string'){
      self.attributes = Object.keys(self.attributes).length > 0 ? JSON.stringify(self.attributes) : null
    }else{
      self.attributes = JSON.parse(self.attributes).length > 0 ? self.attributes : null
    }
  }
}

module.exports = ParticipantReward
