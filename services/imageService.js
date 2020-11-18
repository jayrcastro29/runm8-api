const S3 = require('aws-sdk/clients/s3');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;
const sharp = require('sharp');

const s3 = new S3({
  accessKeyId: env.S3_ACCESS_KEY_ID,
  secretAccessKey: env.S3_SECRET_ACCESS_KEY
});

exports.upload = async (file) => {
  try {
    const image = await resizeImage(file.data)
    if(image.error) return image;
    const type = file.data.split(';')[0].split(':')[1]

    const data = await s3.upload({
      Bucket: env.S3_BUCKET,
      Body: image,
      Key: file.key,
      ContentType: type,
      ContentEncoding: 'base64',
      ACL: 'public-read'
    }).promise()
    return { src: data.Location, key: data.key }
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}

exports.multiUpload = async (files, imgUrls = [], error = []) => {
  if(files.length === 0) return { status: error.length === 0 ? 200 : 500, imgUrls, error }

  let res = await this.upload(files[0]);
  if(res.error){
    error.push(res.error.message)
  }else{
    imgUrls.push({ src: res.src, position: files[0].position })
  }

  files.shift();
  return await this.multiUpload(files, imgUrls, error);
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

exports.multiDelete = async (s3Images = []) => {
  if(s3Images.length > 0){
    s3Images.map( async (data) => {
      const key = new URL(data.src).pathname.slice(1)
      await this.delete(key)
    })
  }
  return { status: 200 }
}

const resizeImage = async (data) => {
  const base64Data = new Buffer.from(data.replace(/^data:image\/\w+;base64,/, ""), 'base64');
  try {
    return await sharp(base64Data)
      .resize({
        fit: sharp.fit.cover,
        width: 512,
        height: 512
      })
      .toBuffer()
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}
