const EventCategory = require('../model/event_category')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const CategoryList = function (params){
  this.list = []
  this.error = []
  validate(params, this)
}

const validate = (params, self) => {
  new Validation(params.categories, self.error, 'event.categories').required().array()
  if(self.error.length > 0) return
  getList(params, self)
  if(new Set(self.list.map(item => item.distance )).size !== self.list.length ){
    self.error.push(responseMsg('category.distances').DUPLICATE_VALUE_ERROR)
  }
}

const getList = (params, self) => {
  if (params.categories.length === 0) return

  let category = new EventCategory(params.categories[0], params.event_id)
  params.categories.shift()
  self.error = [...self.error, ...category.error]
  delete category.error;

  self.list.push(category)
  getList(params, self)
}

module.exports = CategoryList
