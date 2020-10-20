const S3 = require('aws-sdk/clients/s3');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

const s3 = new S3({
  accessKeyId: env.ACCESS_KEY_ID,
  secretAccessKey: env.SECRET_ACCESS_KEY
});

exports.upload = async (file) => {
  try {
    const base64Data = new Buffer.from(file.data.replace(/^data:image\/\w+;base64,/, ""), 'base64');
    const type = file.data.split(';')[0].split(':')[1]

    const data = await s3.upload({
      Bucket: env.S3_BUCKET,
      Body: base64Data,
      Key: file.key,
      ContentType: type,
      ContentEncoding: 'base64',
      ACL: 'public-read'
    }).promise()
    return { file_url: data.Location, key: data.key }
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
    console.log(data)
    return data
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}
