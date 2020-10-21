const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Voucher = function (voucher){
  this.id = uuidv4()
  this.user_id = voucher.user_id
  this.item_reward_id = voucher.item_reward_id
  this.name = voucher.name
  this.quantity = voucher.quantity
  this.discount = voucher.discount
  this.image_url = voucher.image_url
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.item_reward_id, self.error, 'item_reward_id').required().notEmpty()
  new Validation(self.name, self.error, 'name').required().notEmpty()
  new Validation(self.quantity, self.error, 'quantity').required().positiveNumber()
  new Validation(self.discount, self.error, 'discount').required().positiveNumber()
  new Validation(self.image_url, self.error, 'image_url').required().URL()
}

module.exports = Voucher
