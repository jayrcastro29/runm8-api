const validator = require('validator');

module.exports = {
  isPassword: function (password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&#])[A-Za-z\d$@$!%*?&]{8,50}/;
    return regex.test(password)
  },
  isValidBirthdate: function (date) {
    console.log(date)
    if(!validator.isDate(date)) return false
    const now = new Date()
    const minDate = `${now.getFullYear() - 18}/${now.getMonth() + 1}/${now.getDate()}`
    return validator.isBefore(date, minDate)
  },
  isGender: function (gender) {
    return result = ['male', 'female'].includes(gender.toLowerCase()) 
  },
  isUrl: function (url) {
    return validator.isURL(url, { protocols: ['https'] })
  }
}