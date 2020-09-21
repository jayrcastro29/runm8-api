const mysql = require('mysql');
const dotenv = require('dotenv');
const util = require('util');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

const pool = mysql.createPool({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  port: env.DB_PORT,
  connectionLimit: 5,
  connectTimeout: 10000, // 10 seconds
  timezone: 'UTC',
  multipleStatements: true
});

pool.query = util.promisify(pool.query)

module.exports = pool