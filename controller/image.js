
const ImageFile = require('../model/image_file')
const Image = require('../model/image')
const imageService = require('../services/imageService')
const helperService = require('../services/helperService')
const helper = require('../helper')

exports.uploadImage = async (req, res) => {
  const file = new ImageFile({...req.body, path: req.body.type })
  if(file.error.length > 0) return res.status(422).send({ error: file.error, status: 422 })

  delete file.error;
  const uploadRes = await imageService.upload(file)
  if(uploadRes.error) return res.status(uploadRes.error.status).send(uploadRes);

  const image = new Image({...req.body, src: uploadRes.image_url })
  if(image.error.length > 0){
    await imageService.delete(uploadRes.key);
    return res.status(500).send({ error: image.error, status: 500 })
  }

  delete image.error
  const imgRes = await helperService.singleInsert('image', image)
  if(imgRes.error){
    await imageService.delete(uploadRes.key);
    return res.status(imgRes.error.status).send(imgRes)
  }

  let { id, src } = image;
  res.status(200).send({ id, src })
}

exports.deleteImage = async (req, res) => {
  const image = await helperService.getByField('image', 'id', req.params.id);
  if(image.error) return res.status(image.error.status).send(image);

  const key = helper.getS3ObjectKey(image.data.src)
  const deleteRes = await imageService.delete(key)
  if(deleteRes.error) return res.status(deleteRes.error.status).send(deleteRes);

  const deleteImg = await helperService.delete('image', req.params.id)
  if(deleteImg.error) return res.status(deleteImg.error.status).send(deleteImg);

  res.status(200).send(deleteRes)
}

exports.uploadStaticImage = async (req, res) => {
  const file = new ImageFile({...req.body, path: req.body.type })
  if(file.error.length > 0) return res.status(422).send({ error: file.error, status: 422 })

  delete file.error;
  const uploadRes = await imageService.upload(file)
  if(uploadRes.error) return res.status(uploadRes.error.status).send(uploadRes);
  res.status(200).send(uploadRes)
}
