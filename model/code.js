const { v4: uuidv4 } = require('uuid');

const Code = function (code){
  this.id = uuidv4()
  this.user_id = code.user_id
  this.code = generateCode()
  this.code_type = code.code_type
  this.expiration = code.expiration || null
  this.created_at = new Date()
  this.updated_at = new Date()
}

const generateCode = () => {
	const code = Math.floor(100000 + Math.random() * 900000)
	return code;
}

module.exports = Code