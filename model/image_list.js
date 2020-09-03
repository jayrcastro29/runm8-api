const Image = require('../model/image')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const ImageList = function (images, primary_id, secondary_id, type, isOptional = ''){
  this.list = []
  this.error = []
  validate(images, primary_id, secondary_id, type, isOptional, this)
}

const validate = (images, primary_id, secondary_id, type, isOptional, self) => {
  
  if(isOptional === 'required'){
    new Validation(images, self.error, 'event.images').required().array(1)
  }else{
    if(images === undefined && images.length === 0) return
    new Validation(images, self.error, 'event.images').array()
  }

  if(self.error.length > 0) return
  getList(images, primary_id, secondary_id, type, self)
  if(new Set(self.list.map((item, index) => item.position !== 9999 ? item.position : index )).size !== self.list.length ){
    self.error.push(responseMsg('image.position').DUPLICATE_VALUE_ERROR)
  }
}

const getList = (images, primary_id, secondary_id, type, self) => {
  if (images.length === 0) return

  let image = new Image(images[0], primary_id, secondary_id, type)
  images.shift()
  self.error = [...self.error, ...image.error]
  delete image.error;

  self.list.push(image)
  getList(images, primary_id, secondary_id, type, self)
}

module.exports = ImageList
