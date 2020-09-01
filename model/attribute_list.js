const Attribute = require('../model/attribute')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const AttributeList = function (reward){
  this.list = []
  this.attributes = reward.attributes || []
  this.reward_id = reward.id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.attributes, self.error, `reward.attributes`).array()
  if(self.attributes === undefined || self.attributes.length === 0) return
  if(new Set(self.attributes.map(item => item.name )).size !== self.attributes.length ){
    self.error.push(responseMsg('attributes.name').DUPLICATE_VALUE_ERROR)
  }
  getList(self)
}

const getList = (self) => {
  if (self.attributes.length === 0) return

  let attribute = new Attribute(self.attributes[0], self.reward_id)
  self.attributes.shift()
  self.error = [...self.error, ...attribute.error]
  delete attribute.error;

  self.list.push(attribute)
  getList(self)
}

module.exports = AttributeList
