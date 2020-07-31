const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');
const responseMsg = require('../helper/customMessages')
const EmailService = require('./emailService')

const emailService = new EmailService()

exports.sendRegistrationCode = async (user) => {
  let code = await saveRegistrationCode(user)
  if(code.error) return code;
  let mail = {
    receiver: user.email,
    subject: 'Verifying Registration',
    text_body: `Verification code: ${code}`
  }
  const emailRes = await emailService.sendEmail(mail)
  if(emailRes.error) return { error: responseMsg().VERIFICATION_CODE_SENDING_ERROR, status: 500 }
  return emailRes
}

const saveRegistrationCode = async (user) => {
  let code = generateCode();
  const verificationCode = {
    id: uuidv4(),
    user_id: user.id,
    code,
    code_type: 'registration'
  }
  try {
    await pool.query('DELETE FROM verification_code WHERE user_id = ? AND code_type = ?', [user.id, 'registration'])
    const query = 'INSERT INTO verification_code SET ?'
    await pool.query(query, [verificationCode])
    return code
  } catch (error) {
    return { error: responseMsg().VERIFICATION_CODE_SAVING_ERROR, status: 500 }
  }
}

const generateCode = () => {
  const code = Math.floor(100000 + Math.random() * 900000)
  return code;
}