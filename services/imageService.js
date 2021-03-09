const S3 = require('aws-sdk/clients/s3');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;
const sharp = require('sharp');
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')
const Validation = require('../helper/validation')

const s3 = new S3({
  accessKeyId: env.S3_ACCESS_KEY_ID,
  secretAccessKey: env.S3_SECRET_ACCESS_KEY
});

exports.upload = async (file) => {
  try {
    const type = file.data.split(';')[0].split(':')[1]
    const buffer = new Buffer.from(file.data.replace(/^data:image\/\w+;base64,/, ""), 'base64');

    const data = await s3.upload({
      Bucket: env.S3_BUCKET,
      Body: buffer,
      Key: file.key,
      ContentType: type,
      ContentEncoding: 'base64',
      ACL: 'public-read'
    }).promise()
    return { image_url: data.Location, key: data.key }
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}

exports.delete = async (key) => {
  try {
    const data = await s3.deleteObject({
      Bucket: env.S3_BUCKET,
      Key: key
    }).promise()
    return data
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}

exports.deleteS3ImgByUrl = async (url) => {
  const delSrc = new URL(url).pathname.slice(1)
  return await this.delete(delSrc)
}

const resizeImage = async (data, custom) => {
  const preset = {
    fit: sharp.fit.cover,
    width: 512,
    height: 512
  }
  let options = custom || preset
  const buffer = new Buffer.from(data.replace(/^data:image\/\w+;base64,/, ""), 'base64');
  try {
    return await sharp(buffer)
      .resize(options)
      .toBuffer()
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}

exports.validateImage = async (images, type, required = false) => {
  let error = [];
  if(required){
    new Validation(images, error, `${type}.images`).required().array(1)
    if(error.length > 0) return { error: error[0], status: 422 }
  }

  return await validateImageData(images, type, require)
}

const validateImageData = async (images = [], type = '') => {
  if(images.length === 0) return {}
  let currentImgId = images[0];
  if(!currentImgId) return { error: responseMsg('image.id').FIELD_REQUIRE, status: 422 }
  const query = `WHERE id = ? AND type = ?;`
  const img = await helperService.getByQuery('image', query, [currentImgId, type], `Image '${currentImgId}'`)
  if(img.error) return { error: img.error.message, status: 404 } ;
  images.shift();
  return validateImageData(images, type)
}
