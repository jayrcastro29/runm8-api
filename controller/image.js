
const ImageFile = require('../model/image_file')
const imageService = require('../services/imageService')

exports.uploadImage = async (req, res) => {
  const file = new ImageFile(req.body)
  if(file.error.length > 0) return res.status(422).send({ error: file.error, status: 422 })

  delete file.error;
  const uploadRes = await imageService.upload(file)
  if(uploadRes.error) return res.status(uploadRes.error.status).send(uploadRes);

  res.status(200).send(uploadRes)
}

exports.deleteImage = async (req, res) => {
  const deleteRes = await imageService.delete(req.params.key)
  if(deleteRes.error) return res.status(deleteRes.error.status).send(deleteRes);

  res.status(200).send(deleteRes)
}
