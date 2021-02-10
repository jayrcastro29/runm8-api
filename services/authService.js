const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const responseMsg = require('../helper/response')
const codeService = require('./codeService');
const helperService = require('./helperService');
const RunningPoint = require('../model/running_point')
const UserPoint = require('../model/user_point')
const CONSTANTS = require('../helper/constants');
const User = require('../model/user');
const Person = require('../model/person');
const Address = require('../model/address');
const SocialLogin = require('../model/social_login');
const SprintStats = require('../model/sprint_stats');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;
const { JWT_SECRET_KEY } = env;
const { FB_VERIFY_TOKEN, FB_GET_APP_TOKEN } = CONSTANTS();
const appleSignin = require('apple-signin-auth')

exports.signUp = async ({ user, person, address }) => {
  const runningPoint = new RunningPoint({ user_id: user.id })
  const userPoint = new UserPoint({ user_id: user.id })
  const sprintStats = new SprintStats({ user_id: user.id })
  delete runningPoint.error;
  delete userPoint.error;
  delete sprintStats.error;
  delete person.error
	delete user.error
  delete address.error
  try {
    const userRes = await saveUser(user)
    if(userRes.error) return userRes
    const query = `INSERT INTO person SET ?;
                  INSERT INTO address SET ?;
                  INSERT INTO running_point SET ?;
                  INSERT INTO user_point SET ?;
                  INSERT INTO sprint_stats SET ?;`
    await pool.query(query, [person, address, runningPoint, userPoint, sprintStats])
    let { password, ...withoutPw } = user;
    return withoutPw
  } catch (error) {
    await helperService.delete('user', user.id)
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.signIn = async (req, role) => {
  const user = await this.getNormalUserByEmail(req.email, role)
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
  const fbRes = await getFbUserInfo(params.access_token);
  if(fbRes.error || fbRes.data.error) return { error: fbRes.error || fbRes.data.error, status: fbRes.status }
  let { status, id, ...userInfo } = fbRes.data

  const socialLogin = await userSocialLogin({ providerId: id, email: userInfo.email })
  if(socialLogin || socialLogin.error) return socialLogin;

  params = { ...params, ...userInfo }

  const user = await createFBuser(params, fbRes.data.id, 'facebook')
  if(user.error) return user;

  let token = generateToken(user.data)
  return { status: 200, token };
}

exports.signInViaAppleId = async (params) => {
  let { identityToken, user: appleUserId } = params;
  const verification = await verifyAppleIdToken(identityToken);
  if(verification.error) return verification

  let { sub, email } = verification
  if(appleUserId !== sub){
    return { status: 400, message: 'User id do not match' }
  }

  const socialLogin = await userSocialLogin({ providerId: appleUserId, email })
  if(socialLogin || socialLogin.error) return socialLogin;

  params = { ...params, email }

  const user = await createFBuser(params, appleUserId, 'apple')
  if(user.error) return user;

  let token = generateToken(user.data)
  return { status: 200, token };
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

exports.getNormalUserByEmail = async (email, role = 'user') => {
  try {
    const data = await pool.query('SELECT * FROM user WHERE is_fb_login = 0 AND email = ? AND role = ?', [email, role])
    if(data.length === 0) return { error: responseMsg('User').NOT_EXIST };
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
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
  const expiresIn = 90 * 24 * 60 * 60; // jwt token expirations

  const accessToken = jwt.sign({ id, active }, JWT_SECRET_KEY, {
    expiresIn: expiresIn
  });

  return `Bearer ${accessToken}`;
}

const getFbUserInfo = async (accessToken) => {
  const appToken = await helperService.axios('GET', FB_GET_APP_TOKEN)
  if(appToken.error) return appToken

  const userToken = await helperService.axios('GET', FB_VERIFY_TOKEN(appToken.access_token, accessToken) )
  if(userToken.error) return userToken;

  const userInfo = await helperService.axios(
    'GET',
    `https://graph.facebook.com/${userToken.data.user_id}?fields=email,first_name,last_name&access_token=${accessToken}`
  )
  if(userInfo.error) return userInfo
  return { data: userInfo }
}

const verifySocialLogin = async (userSocial) => {
  const socialLogin = await helperService.getByField('social_login', 'provider_key', userSocial.id, 'Social login');
  if(socialLogin.error && socialLogin.error.status === 500) return socialLogin
  if(socialLogin.data){
    const userRes = await helperService.getByField('user', 'id', socialLogin.data.user_id, 'User')
    if(userRes.error && userRes.error.status === 500) return userRes;

    let token = generateToken(userRes.data)
    await updateUserLastLogin(userRes.data.id)
    return { status: 200, token }
  }

  return false
}

const createFBuser = async (params, socialId, provider) => {
  const user = new User({...params, provider, active: 1 }).validateInsert()
	const person = new Person({...params, user_id: user.id }).validateInsert()
	const address = new Address({...params, user_id: user.id }).validateInsert()
  const login = new SocialLogin({
		user_id: user.id,
		provider_key: socialId,
		provider_type: provider
	});
  const errors =  [...user.error, ...person.error, ...address.error, ...login.error]
  if(errors.length > 0) return { error: errors, status: 422 }

  const res = await this.signUp({ user, person, address })
  if(res.error) return res;

  delete login.error
  const socialLoginRes = await helperService.singleInsert('social_login', login)
  if(socialLoginRes.error) return socialLoginRes;

  return { status: 200, data: user}
}

const verifyAppleIdToken = async (identityToken) => {
  try {
    const clientId = 'com.runm8';
    const data = await
      appleSignin.verifyIdToken(identityToken, {
        audience: clientId,
        ignoreExpiration: true, // ignore token expiry (never expires)
    });
    return data
  } catch (err) {
    return { error: err.message, status: 500 }
  }
}

const saveUser = async (user) => {
  try {
    const query = `INSERT INTO user SET ?;
                  UPDATE user SET bib_number = CONCAT('PH', LPAD(LAST_INSERT_ID(), 7, 0) ) WHERE id = ?;`
    const data = await pool.query(query, [user, user.id])
    return { data, status: 200 }
  } catch (error) {
    await helperService.delete('user', user.id)
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const userSocialLogin = async ({ providerId, email }) => {
  const isLoggedIn = await verifySocialLogin({ id: providerId });
  if(isLoggedIn) return isLoggedIn

  const userRes = await helperService.getByField('user', 'email', email, 'User')
  if(userRes.error && userRes.error.status === 500) return userRes;
  if(userRes.data) return responseMsg().EMAIL_ALREADY_TAKEN

  return false
}
