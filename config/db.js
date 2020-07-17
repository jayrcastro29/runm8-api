const mysql = require('mysql');
const dotenv = require('dotenv');
const util = require('util');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

const pool = mysql.createPool({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  port: env.DB_PORT
});

const initializePool = async function( sql, data = null) {
  pool.getConnection((err, connection) => {
    if(err){ initializePool() };
    console.log('connected as id ' + connection.threadId);
    connection.query('SELECT * from users LIMIT 1', (err, rows) => {
      connection.release(); // return the connection to pool
      if(err) throw err;
      console.log('The data from users table are: \n', rows);
    });
});
}

initializePool();

function executeQuery(query, data) {
  try {
    let response = await pool.query(query)
    return response;
  } catch (error) {
    console.error(error);
    return error;
  }
}

exports.executeQuery = executeQuery