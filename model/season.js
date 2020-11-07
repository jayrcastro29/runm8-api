const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Season = function (season){
  this.id = uuidv4()
  this.name = season.name
  this.start_date = season.start_date
  this.end_date = season.end_date
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.name, self.error, 'name').required().notEmpty()
  new Validation(self.start_date, self.error, 'start_date').required().date()
  new Validation(self.end_date, self.error, 'end_date').required().date()
}

module.exports = Season
