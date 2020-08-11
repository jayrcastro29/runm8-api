
const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Reward = function (reward, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.type = reward.type || ''
  this.options = reward.options || ''
  this.fee = reward.fee || 0
  this.photo_url = reward.photo_url || null
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.type, self.error, 'reward_type').required().notEmpty()
  new Validation(self.options, self.error, 'reward_options').required().array()
  new Validation(self.fee, self.error, 'reward_fee').required().naturalNumber()
}

module.exports = Reward