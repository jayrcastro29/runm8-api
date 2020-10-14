const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');
const responseMsg = require('../helper/response')
const EmailService = require('./emailService')
const authService = require('./authService')
const helper = require('../helper')
const helperService = require('./helperService');
const Code = require('../model/code');

const emailService = new EmailService()

exports.sendEmailCode = async (email) => {
  const user = await helperService.getByField('user', 'email', email, 'User')
  if(user.error){
    if(user.error.status === 404) return user;
    return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR }
  }
  if(user.data.active) return responseMsg().EMAIL_ALREADY_VERIFIED
  let code = await saveRegistrationCode(user.data.id)
  if(code.error) return code;
  let mail = {
    receiver: user.data.email,
    subject: 'Verifying Registration',
    text_body: `Verification code: ${code}`
  }
  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR }
  return responseMsg().EMAIL_VERIFICATION_SENT
}

exports.getCode = async (code, user_id, type) => {
  try{
    const codeRes = await pool.query('SELECT * FROM verification_code WHERE user_id = ? AND code = ? AND code_type = ?', [user_id, code, type])
    if(codeRes.length === 0 || helper.isExpired(codeRes.expiration)) return { error: responseMsg().INVALID_EXPIRED_CODE }
    return codeRes;
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.deleteCode = async (code, user_id, type) => {
  try{
    return await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code = ? AND code_type = ?', [user_id, code, type])
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const saveRegistrationCode = async (userId) => {
  const verificationCode = new Code({ user_id: userId, code_type: 'registration' })
  try {
    await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code_type = ?', [userId, 'registration'])
    await pool.query('INSERT INTO verification_code SET ?', verificationCode)
    return verificationCode.code
  } catch (error) {
    return { error: responseMsg().VERIFICATION_CODE_SAVING_ERROR }
  }
}
