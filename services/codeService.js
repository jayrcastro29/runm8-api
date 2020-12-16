const pool = require('../config/db');
const responseMsg = require('../helper/response')
const EmailService = require('./emailService')
const helper = require('../helper')
const Code = require('../model/code');

const emailService = new EmailService()

exports.sendEmailCode = async (user) => {
  const verificationCode = new Code({ user_id: user.id, code_type: 'registration' })
  if(verificationCode.error) return { error: { status: 500, error: verificationCode.error }}

  let code = await saveVerificationCode(verificationCode)
  if(code.error) return code;

  let mail = {
    receiver: user.email,
    subject: 'Email Verification',
    templatePath: 'html-email/emails/registration.html',
    replacements: { code }
  }

  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR }
  return responseMsg().EMAIL_VERIFICATION_SENT
}

exports.getCode = async (code, userId, type) => {
  try{
    const codeRes = await pool.query('SELECT * FROM verification_code WHERE user_id = ? AND code = ? AND code_type = ?', [userId, code, type])
    if(codeRes.length === 0) return { error: responseMsg().INVALID_CODE }
    if(codeRes[0].expiration !== null && helper.isExpired(codeRes[0].expiration) ) return { error: responseMsg().EXPIRED_CODE }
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

exports.sendResetPwCode = async (user) => {
  let expiration = new Date()
  expiration.setMinutes(expiration.getMinutes() + 5)

  const pwCode = new Code({ user_id: user.id, code_type: 'reset_password', expiration })
  if(pwCode.error) return { error: { status: 500, error: pwCode.error }}

  let code = await saveVerificationCode(pwCode)
  if(code.error) return code;
  let mail = { //monkey patch
    receiver: user.email,
    subject: 'Reset Password Verification',
    text_body: `Verification code: ${code}
                Please note that code will expire after 5 minutes.`
  }

  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR }
  return responseMsg().EMAIL_VERIFICATION_SENT
}

const saveVerificationCode = async (code) => {
  try {
    await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code_type = ?', [code.user_id, code.code_type])
    await pool.query('INSERT INTO verification_code SET ?', code)
    return code.code
  } catch (error) {
    return { error: responseMsg().VERIFICATION_CODE_SAVING_ERROR }
  }
}
