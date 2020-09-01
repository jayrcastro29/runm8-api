const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Attribute = function (attribute, event_reward_id){
  this.id = uuidv4()
  this.event_reward_id = event_reward_id
  this.name = attribute.name
  this.options = attribute.options
  this.created_at = new Date().toISOString()
  this.updated_at = new Date().toISOString()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.event_reward_id, self.error, 'attribute.event_reward_id').required()
  new Validation(self.name, self.error, 'attribute.name').required().notEmpty()
  new Validation(self.options, self.error, 'attribute.options').required().array(1)
  if(self.error.length > 0) return
  if(typeof self.options !== 'string'){
    self.options = self.options.length > 0 ? JSON.stringify(self.options) : null
  }else{
    self.options = JSON.parse(self.options).length > 0 ? self.options : null
  }
}

module.exports = Attribute