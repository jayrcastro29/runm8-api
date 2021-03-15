const S3 = require('aws-sdk/clients/s3');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

const s3 = new S3({
  accessKeyId: env.S3_ACCESS_KEY_ID,
  secretAccessKey: env.S3_SECRET_ACCESS_KEY
});

exports.uploadBuffer = async ({ buffer, key, type }) => {
  try {
    const data = await s3.upload({
      Bucket: env.S3_BUCKET,
      Body: buffer,
      Key: key,
      ContentType: type,
      ContentEncoding: 'base64',
      ACL: 'public-read'
    }).promise()
    return { url: data.Location, key: data.key, status: 200 }
  } catch (error) {
		return { error: { message: error.message, status: 500 } }
  }
}
