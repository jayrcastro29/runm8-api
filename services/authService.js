const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { JWT_SECRET_KEY } = dotenv.config().parsed;
const responseMsg = require('../helper/response')
const codeService = require('./codeService')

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
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.signIn = async (req) => {
  let user = await this.getUserByEmail(req.email);
  if(user.error){
    if(user.error.status === 500) return user;
    return { error:  responseMsg().INVALID_LOGIN }
  }
  const match = await bcrypt.compare(req.password, user.password);
  if(!match) return { error:  responseMsg().INVALID_LOGIN }

  let token = generateToken(user)

  await updateUserLastLogin(user.id)
  return { status: 200, token }
}

exports.verifyUserEmail = async (user) => {
  const codeRes = await codeService.getCode(user.code, user.id, 'registration')
  if(codeRes.error) return codeRes;
  try{
    await pool.query('UPDATE user SET active = 1 WHERE id = ?', [user.id] )
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
  const deleteRes = await codeService.deleteCode(user.code, user.id, 'registration')
  if(deleteRes.error) return { error: responseMsg().VERIFICATION_ERROR }
  return responseMsg().VERIFICATION_SUCCESSFUL
}

exports.getUserByEmail = async (email) => {
  try {
    const user = await pool.query('SELECT * FROM user WHERE email = ?', [email])
    if(user.length == 0) return { error: responseMsg('User').NOT_EXIST }
    return user[0]
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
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
  let { id, active } = user;
  const expiresIn = 7 * 24 * 60 * 60; // jwt token expirations

  const accessToken = jwt.sign({ id, active }, JWT_SECRET_KEY, {
    expiresIn: expiresIn
  });

  return `Bearer ${accessToken}`;
}
