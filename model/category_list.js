const Category = require('../model/category')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const CategoryList = function (event){
  this.list = []
  this.categories = event.categories
  this.event_id = event.event_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.categories, self.error, 'event.categories').required().array()
  if(self.error.length > 0) return
  getList(self)
  if(new Set(self.list.map(item => item.distance )).size !== self.list.length ){
    self.error.push(responseMsg('category.distances').DUPLICATE_VALUE_ERROR)
  }
}

const getList = (self) => {
  if (self.categories.length === 0) return

  let category = new Category(self.categories[0], self.event_id)
  self.categories.shift()
  self.error = [...self.error, ...category.error]
  delete category.error;

  self.list.push(category)
  getList(self)
}

module.exports = CategoryList
