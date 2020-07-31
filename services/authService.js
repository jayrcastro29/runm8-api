const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { JWT_SECRET_KEY } = dotenv.config().parsed;
const responseMsg = require('../helper/customMessages')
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
    return { error: error.sqlMessage, status: 400 }
  }
}

exports.signIn = async (req) => {
  let user = await getUserByEmail(req.email);
  if(user.error) return user
  const match = await bcrypt.compare(req.password, user.password);
  if(!match) return { error:  responseMsg().INVALID_LOGIN, status: 400 }

  let token = generateToken(user)

  await updateUserLastLogin(user.id)
  return { token }
}

exports.verifyAccount = async (req) => {
  let user = await getUserByEmail(req.email)
  if(user.error) return user

  const codeRes = await codeService.getCode(req.code, user.id, 'registration')
  if(codeRes.error) return codeRes;
  try{
    const verify = pool.query('UPDATE user SET active = 1 WHERE id = ?', [user.id] )
    const deleteRes = codeService.deleteCode(req.code, user.id, 'registration')
    return Promise.all([verify, deleteRes]).then((data) => {
      if(data[0].error || data[1].error) return { error: responseMsg().VERIFICATION_ERROR, status: 500 }
      return { message: responseMsg().VERIFICATION_SUCCESSFUL };
    })
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

const getUserByEmail = async (email) => {
  try {
    const user = await pool.query('SELECT * FROM user WHERE email = ?', [email])
    if(user.length == 0) return { error: responseMsg('User').NOT_EXIST, status: 400 }
    return user[0]
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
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
  const expiresIn = 24 * 60 * 60; // jwt token expirations

  const accessToken = jwt.sign({ id, active }, JWT_SECRET_KEY, {
    expiresIn: expiresIn
  });

  return `Bearer ${accessToken}`;
}
