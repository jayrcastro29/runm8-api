const validator = require('validator');
const defGender = ['male', 'female']

module.exports = {
  isPassword: function (password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&#])[A-Za-z\d$@$!%*?&]{8,50}/;
    return regex.test(password)
  },
  isValidBirthdate: function (date) {
    const now = new Date()
    const minDate = `${now.getFullYear() - 18}/${now.getMonth() + 1}/${now.getDate()}`
    return validator.isBefore(date, minDate)
  },
  isGender: function (gender) {
    if(gender === null) return false
    return defGender.includes(gender.toString().toLowerCase())
  },
  isUrl: function (url) {
    return validator.isURL(url.toString(), { protocols: ['https'] })
  },
  isZipcode: function (code) {
    if(code === null) return false
    return validator.isPostalCode(code.toString(), 'any')
  },
  isEmpty: function (string) {
    if(string === null || typeof string !== 'string') return true
    return validator.isEmpty(string.toString())
  },
  isEmail: function (email) {
    if(email === null) return false
    return validator.isEmail(email)
  },
  updateParams: function (model) {
    delete model.validateBeforeSave;
    delete model.validateBeforeUpdate;
    delete model.id;
    const data = Object.entries(model)
    let params = {}
    data.map((val) => {
      let key = val[0], value = val[1]
      if(value !== undefined) params = {...params, [key]: value }
    })
    return params
  },
  isExpired: function (exp) {
    let now = new Date()
    now = now.getTime()
    return now > exp
  },
  isRole: function (role) {
    if(!role) return true // if empty role, database default is user
    if(['user', 'admin'].includes(role)) return true
    return false
  }
}
