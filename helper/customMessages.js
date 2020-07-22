
// custom response messages

module.exports = (field = '') => Object.freeze({
  FIELD_REQUIRE: { field, message: `${field} is required.` },
  INVALID_EMAIL: { field, message: 'Valid email is required.' },
  INVALID_PASSWORD: {
    field,
    message: 'Password should be atleast 8 characters long, has atleast one uppercase and lowercase letter, a number and a special character (@$!%*?&#).'
  },
  USER_NOT_EXIST: 'User does not exist!',
  INVALID_LOGIN: 'Invalid login credentials'
})