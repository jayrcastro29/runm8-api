const Image = require('../model/image')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const ImageList = function (images, reference_id, type){
  this.list = []
  this.error = []
  validate(images, reference_id, type, this)
}

const validate = (images, reference_id, type, self) => {
  new Validation(images, self.error, 'event.images').required().array()
  if(self.error.length > 0) return
  getList(images, reference_id, type, self)
  if(new Set(self.list.map((item, index) => item.position !== 9999 ? item.position : index )).size !== self.list.length ){
    self.error.push(responseMsg('image.position').DUPLICATE_VALUE_ERROR)
  }
}

const getList = (images, reference_id, type, self) => {
  if (images.length === 0) return

  let image = new Image(images[0], reference_id, type)
  images.shift()
  self.error = [...self.error, ...image.error]
  delete image.error;

  self.list.push(image)
  getList(images, reference_id, type, self)
}

module.exports = ImageList
