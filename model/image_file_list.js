const ImageFile = require('../model/image_file')
const Validation = require('../helper/validation')
const responseMsg = require('../helper/response')

const ImageFileList = function (images, path){
  this.list = []
  this.error = []
  validate(images, path, this)
}

const validate = (images, path, self) => {
  new Validation(images, self.error, 'event.images').required().array(1)
  if(self.error.length > 0) return

  getList(images, path, self)
}

const getList = (images, path, self) => {
  if (images.length === 0) return

  let image = new ImageFile({...images[0], ...{ path } })
  images.shift()
  self.error = [...self.error, ...image.error]
  delete image.error;

  self.list.push(image)
  getList(images, path, self)
}

module.exports = ImageFileList
