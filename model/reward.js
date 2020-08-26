
const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Reward = function (reward, event_package_id, event_id){
  this.id = uuidv4()
  this.event_id = event_id
  this.event_package_id = event_package_id
  this.name = reward.name || ''
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_package_id, self.error, 'reward.event_package_id').required()
  new Validation(self.name, self.error, 'reward_name').required().notEmpty()
}

module.exports = Reward