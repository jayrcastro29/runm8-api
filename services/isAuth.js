
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const dotenv = require('dotenv');
const responseMsg = require('../helper/response')
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;
const { JWT_SECRET_KEY } = env;

exports.authenticated = async (req, res, next) => {
  try {
    const token = getToken(req)
    if(!token) return res.status(401).send({ error: responseMsg().ACCESS_DENIED })
    const decoded = jwt.verify(token, JWT_SECRET_KEY);
    if(!decoded || !decoded.id) return res.status(401).send({ error: responseMsg().ACCESS_DENIED })

    const user = await currentUser(decoded.id)
    if(user.error) return res.status(401).send({ error: responseMsg().ACCESS_DENIED })
    req.currentUser = user.data;
    return next()
  } catch (error) {
    return res.status(401).send({ error: responseMsg().TOKEN_EXPIRED })
  }
}

exports.authorized = (roles = []) => {
  return async function(req, res, next) {
    if(!req.currentUser.active || !roles.includes(req.currentUser.role)) return res.status(401).send({ error: responseMsg().ACCESS_DENIED })
    return next()
  }
}

exports.isNormalAccount = (req, res, next) => {
  if(req.currentUser.is_fb_login) return res.status(401).send({ error: responseMsg().ACCESS_DENIED })
  return next()
}

const currentUser = async (id) => {
  try {
    const query = 'SELECT * FROM user WHERE id = ?'
    const user = await pool.query(query, [id])
    if(user.length == 0) return { error: responseMsg().INVALID_LOGIN }
    delete user[0].password;
    delete user[0].created_at;
    delete user[0].updated_at;
    return { data: user[0] }
  } catch (error) {
    return { error: error.sqlMessage }
  }
}

const getToken = (req) => {
  if (
    (req.headers.authorization && req.headers.authorization.split(' ')[0] === 'Token') ||
    (req.headers.authorization && req.headers.authorization.split(' ')[0] === 'Bearer')
  ) {
    return req.headers.authorization.split(' ')[1]
  }
  if((req.headers.cookie && req.headers.cookie.split('=')[0] === 'Token')){
    return decodeURI(req.headers.cookie).split(' ')[1]
  }
  return null;
}
