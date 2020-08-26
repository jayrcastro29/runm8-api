const Category = require('../model/category')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const CategoryList = function (categories, event_id){
  this.list = []
  this.error = []
  validate(categories, event_id, this)
}

const validate = (categories, event_id, self) => {
  new Validation(categories, self.error, 'event.categories').required().array()
  if(self.error.length > 0) return
  getList(categories, event_id, self)
  if(new Set(self.list.map(item => item.distance )).size !== self.list.length ){
    self.error.push(responseMsg('category.distances').DUPLICATE_VALUE_ERROR)
  }
}

const getList = (categories, event_id, self) => {
  if (categories.length === 0) return

  let category = new Category(categories[0], event_id)
  categories.shift()
  self.error = [...self.error, ...category.error]
  delete category.error;

  self.list.push(category)
  getList(categories, event_id, self)
}

module.exports = CategoryList
