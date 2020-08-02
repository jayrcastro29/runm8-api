const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');
const responseMsg = require('../helper/customMessages')
const EmailService = require('./emailService')
const authService = require('./authService')
const helper = require('../helper')

const emailService = new EmailService()

exports.sendEmailCode = async (email) => {
  let user = await authService.getUserByEmail(email)
  if(user.error) return { error: responseMsg('User').NOT_EXIST, status: 500 }
  if(user.active) return { error: responseMsg().EMAIL_ALREADY_VERIFIED, status: 400 }
  let code = await saveRegistrationCode(user.id)
  if(code.error) return code;
  let mail = {
    receiver: user.email,
    subject: 'Verifying Registration',
    text_body: `Verification code: ${code}`
  }
  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR, status: 500 }
  return { message: responseMsg().EMAIL_VERIFICATION_SENT };
}

exports.getCode = async (code, user_id, type) => {
  try{
    const codeRes = await pool.query('SELECT * FROM verification_code WHERE user_id = ? AND code = ? AND code_type = ?', [user_id, code, type])
    if(codeRes.length === 0 || helper.isExpired(codeRes.expiration)) return { error: responseMsg().INVALID_EXPIRED_CODE, status: 400 }
    return codeRes;
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.deleteCode = async (code, user_id, type) => {
  try{
    return await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code = ? AND code_type = ?', [user_id, code, type])
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

const saveRegistrationCode = async (userId) => {
  let code = generateCode();
  const verificationCode = {
    id: uuidv4(),
    user_id: userId,
    code,
    code_type: 'registration'
  }
  try {
    await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code_type = ?', [userId, 'registration'])
    await pool.query('INSERT INTO verification_code SET ?', verificationCode)
    return code
  } catch (error) {
    return { error: responseMsg().VERIFICATION_CODE_SAVING_ERROR, status: 500 }
  }
}

const generateCode = () => {
  const code = Math.floor(100000 + Math.random() * 900000)
  return code;
}