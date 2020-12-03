const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const Image = function (image){
  this.id = uuidv4()
  this.src = image.src
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.src, self.error, 'src').required().URL()
}

module.exports = Image
