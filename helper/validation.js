const helper = require('../helper')
const validator = require('validator');
const responseMsg = require('./response')

const Validation = function (data, error, field) {
  this.required = () => { // return error if data is undefined
    if(data === undefined) error.push(responseMsg(field).FIELD_REQUIRE)
    return this;
  }
  this.notEmpty = () => { // return error if data is present but not a string
    if(data !== undefined && helper.isEmpty(data) ) error.push(responseMsg(field).INVALID_STRING)
    return this;
  }
  this.email = () => { // return error if data is null or is not email
    if(data !== undefined && !helper.isEmail(data) ) error.push(responseMsg(field).INVALID_EMAIL)
    return this;
  }
  this.password = () => {
    if(data !== undefined && !helper.isPassword(data)) error.push(responseMsg(field).INVALID_PASSWORD)
    return this;
  }
  this.URL = () => {
    if(data !== undefined && data !== '' && !helper.isUrl(data)) error.push(responseMsg(field).INVALID_AVATAR_URL)
    return this;
  }
  this.date = () => {
    if(data !== undefined && data !== '' && data !== null && !validator.isDate(data) && !validator.isISO8601(data) ) error.push(responseMsg(field).INVALID_DATE)
    return this;
  }
  this.legalAge = () => {
    if(data !== undefined && data !== '' && data !== null && validator.isDate(data) && !helper.isValidBirthdate(data)) error.push(responseMsg('birthdate').BELOW_LEGAL_AGE)
    return this;
  }
  this.gender = () => {
    if(data !== undefined && data !== '' && data !== null && !helper.isGender(data)) error.push(responseMsg(field).INVALID_GENDER)
    return this;
  }
  this.zipcode = () => {
    if(data !== undefined && !helper.isZipcode(data)) error.push(responseMsg(field).INVALID_ZIPCODE)
    return this;
  }
  this.latLng = () => {
    if(data && !helper.isLatLng(data)) error.push(responseMsg(field).INVALID_LAT_LONG)
    return this;
  }
  this.role = () => {
    if(data !== undefined && !helper.isRole(data)) error.push(responseMsg(field).INVALID_ROLE)
    return this;
  }
  this.number = () => {
    if(data !== undefined && !helper.isNumber(data)) error.push(responseMsg(field).INVALID_NUMERIC_VALUE)
    return this;
  }
  this.sprintType = () => {
    if(data !== undefined && !helper.isSprintType(data)) error.push(responseMsg(field).INVALID_SPRINT_TYPE)
    return this;
  }
  this.array = (min, max) => {
    if(data !== undefined && !helper.isArray(data, min, max)) error.push(responseMsg(field).INVALID_ARRAY_VALUE)
    return this;
  }
  this.naturalNumber = () => {
    if(data != undefined && (!helper.isNumber(data) || !(data >= 0)) ) error.push(responseMsg(field).INVALID_NATURAL_NUMBER)
    return this;
  }
  this.rewardType = () => {
    if(data !== undefined && !helper.isRewardType(data) ) error.push(responseMsg(field).INVALID_REWARD_TYPE)
    return this;
  }
  this.boolean = () => {
    if(data !== undefined && !helper.isBoolean(data) ) error.push(responseMsg(field).INVALID_BOOLEAN_VALUE)
    return this;
  },
  this.mobileNumber = () => {
    if(data !== undefined && !helper.isMobileNumber(data) ) error.push(responseMsg(field).INVALID_MOBILE_NUMBER)
    return this;
  }
  this.badgeType = () => {
    if(data !== undefined && !helper.isBadgeType(data) ) error.push(responseMsg(field).INVALID_BADGE_TYPE)
    return this;
  }
  this.logType = () => {
    if(data !== undefined && !helper.logType(data) ) error.push(responseMsg(field).INVALID_LOG_TYPE)
    return this;
  }
  this.positiveNumber = () => {
    if(data !== undefined && (!helper.isNumber(data) || !(data > 0)) ) error.push(responseMsg(field).INVALID_POSITIVE_NUMBER)
    return this;
  }
  this.object = () => {
    if(data !== undefined && !helper.isObject(data)) error.push(responseMsg(field).INVALID_OBJECT_VALUE)
    return this;
  }
  this.itemRewardtype = () => {
    if(data !== undefined && !helper.isItemRewardtype(data)) error.push(responseMsg(field).INVALID_ITEM_REWARD_TYPE)
    return this;
  }
  this.dataURI = () => {
    if(data != undefined && !validator.isDataURI(data) ) error.push(responseMsg(field).INVALID_DATA_URI_VALUE)
    return this;
  }
  this.mimeType = () => {
    if(data != undefined && !validator.isMimeType(data) ) error.push(responseMsg(field).INVALID_MIME_TYPE_VALUE)
    return this;
  }
  this.imagePath = () => {
    if(data != undefined && !helper.isImagePath(data) ) error.push(responseMsg(field).INVALID_IMAGE_PATH_VALUE)
    return this;
  }
  this.relationType = () => {
    if(data != undefined && !helper.isRelationType(data) ) error.push(responseMsg(field).INVALID_RELATION_TYPE)
    return this;
  },
  this.sprintSubStatus = () => {
    if(data != undefined && !helper.isSprintSubStatus(data) ) error.push(responseMsg(field).INVALID_SPRINT_SUBMISSION_STATUS)
    return this;
  },
  this.activityType = () => {
    if(data !== undefined && !helper.isActivityType(data)) error.push(responseMsg(field).INVALID_ACTIVITY_TYPE)
    return this;
  }
}

module.exports = Validation