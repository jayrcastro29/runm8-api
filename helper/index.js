const validator = require('validator');
const CONSTANTS = require('./constants')
const bcrypt = require('bcrypt');
const responseMsg = require('./response')

module.exports = {
  isPassword: function (password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[_$@$!%*?&#])[A-Za-z\d_$@$!%*?&#]{8,50}/;
    return regex.test(password)
  },
  isValidBirthdate: function (date) {
    const now = new Date()
    const minDate = `${now.getFullYear() - 18}/${now.getMonth() + 1}/${now.getDate()}`
    return validator.isBefore(date, minDate)
  },
  isGender: function (gender) {
    if(gender === null || gender === '') return false;
    return CONSTANTS().DEFAULT_GENDERS.includes(gender.toString().toLowerCase())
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
    if(email === null || typeof email !== 'string') return false
    return validator.isEmail(email)
  },
  sanitizeObj: function (model) {
    const data = Object.entries(model)
    let params = {}
    data.map((val) => {
      let key = val[0], value = val[1]
      if(value !== undefined && typeof value !== 'function') params = {...params, [key]: value }
    })
    return params
  },
  isExpired: function (exp) {
    let now = new Date()
    now = now.getTime()
    return now > exp
  },
  isLatLng: function (data) {
    if(data === null || data === '') return false
    if(!validator.isJSON(data)) return false
    let parseData = JSON.parse(data)
    let stringData = `${parseData.lat},${parseData.lng}`
    return validator.isLatLong(stringData)
  },
  isRole: function (role) {
    if(role === null || role === '') return true // if empty role, database default is user
    return ['user', 'admin'].includes(role)
  },
  isNumber: function (data) {
    if(data === null || data === '') return false
    let value = data;
    if(typeof value !== 'string') value = value.toString()
    return validator.isNumeric(value, { no_symbols: true }) || validator.isDecimal(value)
  },
  isSprintType: function (data) {
    if(data === null || data === '')return false
    return ['outdoor', 'indoor', 'manual_upload'].includes(data)
  },
  isArray: function (data, min = 0, max = 10) {
    if(data === null || data === '') return false
    if (min > max ){
      min = 0
      max = 10
    }
    try {
      if(typeof data === 'string'){
        data = JSON.parse(data)
      }
      return Array.isArray(data) && data.length >= min && data.length <= max
    } catch (error) {
      return false
    }
  },
  isRewardType: function (type) {
    if(type === null || type === '') return false
    return ['shirt', 'medal'].includes(type)
  },
  isBoolean: function (data) {
    if(typeof data === 'string' ) return validator.isBoolean(data)
    return [true, false, 1,0].includes(data)
  },
  getColumns: function (data = {}) {
    let keys = Object.keys(data)
    return keys.join(', ')
  },
  getValues: function (data = []){
    let values = [], sqlVal = ''
    data.map((val) => {
      values.push( Object.values(val) )
    })
    return values
  },
  limitPage: function ( limit, page ){
    limit = parseInt(limit) || 20;
    page = parseInt(page) || 1;
    const offset = limit * (page - 1)
    return { limit, offset }
  },
  isMobileNumber: function (number){
    if(number === null || number === '') return false;
    const regex = /^(09|\+639)\d{9}$/
    return regex.test(number)
  },
  isBadgeType: function (type){
    if(type === null || type === '') return false
    return ['event', 'challenge'].includes(type)
  },
  logType: function (type){
    if(type === null || type === '') return false
    return ['join_event', 'finish_event', 'finish_run'].includes(type)
  },
  isObject: function (object){
    if(object === null || object === '') return false
    return object.constructor === ({}).constructor
  },
  isItemRewardtype: function (data){
    if(data === null || data === '') return false
    return ['voucher'].includes(data)
  },
  isImagePath: function (data){
    if(data === null || data === '') return false
    return Object.values(CONSTANTS().FILE_PATHS).includes(data)
  },
  hashPassword: function (password) {
    const saltRounds = 10; // make the password stronger
    const salt = bcrypt.genSaltSync(saltRounds);
    const hash = bcrypt.hashSync(password, salt);
    return hash
  },
  getS3ObjectKey: function (url) {
    return new URL(url).pathname.slice(1)
  },
  setMultipleOrQuery: function (key, array = []){
    let string = ''
    array.map((val, index) => {
      string += `${key} = '${val}'`
      string = index + 1 < array.length ? `${string} OR ` : string
    })
    return string
  },
  validateDuplicateValue: function (data = [], key) {
    if(new Set(data.map((item, index) => {
      return item[key] !== 9999 ? item[key] : index
    })).size !== data.length ){
      return { error: responseMsg(key).DUPLICATE_VALUE_ERROR }
    }
    return {}
  },
  validateDuplicates: function (uniqueKeys, data = []) {
    let duplicateError = []
    uniqueKeys.map((key) => {
      const duplicate = this.validateDuplicateValue(data, key);
      if(duplicate.error){
        duplicateError.push(duplicate.error)
      }
    })
    if(duplicateError.length > 0) return { error: duplicateError }
    return {}
  },
  extractValue: function (objArray = [], key) {
    if(objArray.length === 0) return []
    return objArray.map(a => a[key]);
  },
  isRelationType: function (type) {
    if(type === null || type === '') return false
    return ['follow', 'block'].includes(type)
  },
  isSprintSubStatus: function (status) {
    if(status === null || status === '') return false
    return ['pending', 'approved', 'rejected'].includes(status)
  },
  calculateAveragePacing: function (duration, distance) {
    let seconds = duration / 1000,
      pace = seconds / distance,
      paceHours = (pace/60) / 60
      paceMinutes = (paceHours - Math.floor(paceHours)) * 60
  
      paceSeconds = Math.floor((paceMinutes - Math.floor(paceMinutes)) * 60)
      if(paceSeconds < 10) {
        paceSeconds = '0' + paceSeconds;
      }
  
    return `${Math.floor(paceHours)}:${Math.floor(paceMinutes)}:${paceSeconds}`
  },
  addDays: function (date, days) {
    var result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },
  nextChar: function(c) {
    return String.fromCharCode(c.charCodeAt(0) + 1);
  },
  isActivityType: function (data) {
    if(data === null || data === '')return false
    return ['run', 'ride'].includes(data)
  },
}
