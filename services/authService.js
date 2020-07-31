const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { JWT_SECRET_KEY } = dotenv.config().parsed;
const responseMsg = require('../helper/customMessages')

exports.signUp = async ({ user, person, address }) => {
  user.password = hashPassword(user.password)
  delete person.error
	delete user.error
  delete address.error
  try {
    const query1 = 'INSERT INTO user SET ?'
    await pool.query(query1, user)
    const query2 = 'INSERT INTO person SET ?'
    const personRes = pool.query(query2, person)
    const query3 = 'INSERT INTO address SET ?'
    const addressRes = pool.query(query3, address)

    Promise.all([ personRes, addressRes ])
    let {password, ...withoutPw} = user;
    return withoutPw
  } catch (error) {
    return { error: error.sqlMessage, status: 400 }
  }
}

exports.signIn = async (req) => {
  let user;
  try {
    user = await pool.query('SELECT * FROM user WHERE email = ?', [req.email])
  } catch (error) {
    return { error: error.sqlMessage }
  }

  if(user.length == 0) return { error: responseMsg().INVALID_LOGIN }
  const match = await bcrypt.compare(req.password, user[0].password);
  if(!match) return { error:  responseMsg().INVALID_LOGIN }

  let token = generateToken(user[0])

  await updateUserLastLogin(user[0].id)
  return { token }
}

const updateUserLastLogin = async (id) => {
  const now = new Date().toISOString()
  try {
    return await pool.query('UPDATE user SET last_login_date = ?', [now])
  } catch (error) {
    return { error: error.sqlMessage }
  }
}

const hashPassword = (password) => {
  const saltRounds = 10; // make the password stronger
  const salt = bcrypt.genSaltSync(saltRounds);
  const hash = bcrypt.hashSync(password, salt);
  return hash
}

const generateToken = (user) => {
  let { id } = user;
  const expiresIn = 24 * 60 * 60; // jwt token expirations

  const accessToken = jwt.sign({ id }, JWT_SECRET_KEY, {
    expiresIn: expiresIn
  });

  return `Bearer ${accessToken}`;
}
