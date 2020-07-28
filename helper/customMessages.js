
// custom response messages

module.exports = (field = '') => Object.freeze({
  FIELD_REQUIRE: { field, message: `${field} is required.` },
  INVALID_EMAIL: { field, message: 'Valid email is required.' },
  INVALID_PASSWORD: {
    field,
    message: 'Password should be atleast 8 characters long, has atleast one uppercase and lowercase letter, a number and a special character (@$!%*?&#).'
  },
  NOT_EXIST: `${field} does not exist!`,
  INVALID_LOGIN: 'Invalid login credentials',
  INVALID_BIRTHDATE: { field, message: 'Invalid birthdate or user is not 18 above.' },
  INVALID_GENDER: { field, message: 'Invalid gender or is not yet define to the current options.' },
  INVALID_AVATAR_URL: { field, message: 'Invalid url or url is not secured (https).' },
  INVALID_ZIPCODE: { field, message: 'Invalid zip code.' },
  ACCESS_DENIED: 'Access Denied: You do not have correct privilege to perform this operation.'
})