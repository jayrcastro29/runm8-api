
const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const ItemReward = function (item){
  this.id = uuidv4()
  this.name = item.name
  this.cost = item.cost
  this.amount = item.amount
  this.type = item.type
  this.image_url = item.image_url
  this.total_count = item.total_count
  this.remaining_count = item.remaining_count || item.total_count || 0
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.name, self.error, 'name').required().notEmpty()
  new Validation(self.cost, self.error, 'cost').required().naturalNumber()
  new Validation(self.amount, self.error, 'amount').required().naturalNumber()
  new Validation(self.type, self.error, 'type').required().itemRewardtype()
  new Validation(self.total_count, self.error, 'total_count').required().naturalNumber()
  new Validation(self.remaining_count, self.error, 'remaining_count').naturalNumber()
  new Validation(self.image_url, self.error, 'image_url').required().URL();
  if(self.error.length === 0){
    self.cost = parseFloat(self.cost)
    self.amount = parseFloat(self.amount)
  }
}

module.exports = ItemReward