const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { JWT_SECRET_KEY } = dotenv.config().parsed;
const responseMsg = require('../helper/response')
const codeService = require('./codeService');
const helperService = require('./helperService');
const RunningPoint = require('../model/running_point')
const UserPoint = require('../model/user_point')
const CONSTANTS = require('../helper/constants')

const { FB_VERIFY_TOKEN, FB_GET_APP_TOKEN } = CONSTANTS();

exports.signUp = async ({ user, person, address }) => {
  const runningPoint = new RunningPoint({ user_id: user.id })
  const userPoint = new UserPoint({ user_id: user.id })
  delete runningPoint.error;
  delete userPoint.error;
  delete person.error
	delete user.error
  delete address.error
  try {
    await pool.query('INSERT INTO user SET ?', user)
    const personRes = pool.query('INSERT INTO person SET ?', person)
    const addressRes = pool.query('INSERT INTO address SET ?', address)
    const rpRes = pool.query('INSERT INTO running_point SET ?', runningPoint)
    const upRes = pool.query('INSERT INTO user_point SET ?', userPoint)

    return Promise.all([ personRes, addressRes, rpRes, upRes ]).then(() => {
      let {password, ...withoutPw} = user;
      return withoutPw
    })
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.signIn = async (req) => {
  const user = await helperService.getByField('user', 'email', req.email, 'User')
  if(user.error){
    if(user.error.status === 500) return user;
    return { error: responseMsg().INVALID_LOGIN }
  }
  const match = await bcrypt.compare(req.password, user.data.password);
  if(!match) return { error:  responseMsg().INVALID_LOGIN }

  let token = generateToken(user.data)

  await updateUserLastLogin(user.data.id)
  return { status: 200, token }
}

exports.signInViaFB = async (params) => {
  const appToken = await helperService.axios('GET', FB_GET_APP_TOKEN)
  const userToken = await helperService.axios('GET', FB_VERIFY_TOKEN(appToken, params.access_token) )
  // return fbRes;
  if(userToken.error) return userToken

  return {};

}

exports.verifyUserEmail = async (user) => {
  const userRes = await helperService.getByField('user', 'id', user.id, 'User')
  if(userRes.error) return userRes;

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

exports.changePassword = async (userId, plainPw, params) => {
  delete params.error;

  const user = await helperService.getByField('user', 'id', userId, 'User')
  if(user.error) return user;

  const isValidPw = await bcrypt.compare(params.current_password, user.data.password);
  if(!isValidPw) return { error: responseMsg().INVALID_CURRENT_PASSWORD }

  const isSameAsOldPw = await bcrypt.compare(plainPw, user.data.password);
  if(isSameAsOldPw) return { error: responseMsg().PASSWORD_SAME_AS_CURRENT }

  delete params.current_password;
  const res = await helperService.updateByField('user', params, 'id', userId);
  if(res.error) return res;

	return responseMsg().PASSWORD_UPDATED_SUCCESSFULLY
}

exports.verifyResetPwCode = async (user, code) => {
  const codeRes = await codeService.getCode(code, user.id, 'reset_password')
  if(codeRes.error) return codeRes;

  await codeService.deleteCode(code, user.id, 'reset_password')

  let token = generateToken(user)
  return { status: 200, token }
}

const updateUserLastLogin = async (id) => {
  const now = new Date()
  try {
    return await pool.query('UPDATE user SET last_login_date = ? WHERE id = ?', [now, id])
  } catch (error) {
    return { error: error.sqlMessage }
  }
}

const generateToken = (user) => {
  let { id, active } = user;
  const expiresIn = 60 * 24 * 60 * 60; // jwt token expirations

  const accessToken = jwt.sign({ id, active }, JWT_SECRET_KEY, {
    expiresIn: expiresIn
  });

  return `Bearer ${accessToken}`;
}

const getFbAppToken = async () => {
  const appToken = await helperService.axios('GET', `${FB_DOMAIN}${FB_GET_APP_TOKEN}&input_token=${params.access_token}`)
  return appToken;
}