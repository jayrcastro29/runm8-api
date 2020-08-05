
// custom response messages

module.exports = (field = '') => Object.freeze({
  FIELD_REQUIRE: { field, message: `${field} is required.` },
  INVALID_EMAIL: { field, message: 'Invalid email.' },
  INVALID_PASSWORD: {
    field,
    message: 'Password should be atleast 8 characters long, has atleast one uppercase and lowercase letter, a number and a special character (@$!%*?&#).'
  },
  NOT_EXIST: { message: `${field} does not exist!` },
  INVALID_LOGIN: { message: 'Invalid login credentials.' },
  INVALID_DATE: { field, message: 'Invalid date.' },
  INVALID_GENDER: { field, message: 'Invalid gender or is not yet define to the current options.' },
  INVALID_AVATAR_URL: { field, message: 'Invalid url or url is not secured (https).' },
  INVALID_ZIPCODE: { field, message: 'Invalid zip code.' },
  ACCESS_DENIED: { message: 'Access Denied: You do not have correct privilege to perform this operation.' },
  TOKEN_EXPIRED: { message: 'Access Denied: Your token has already expired.' },
  BELOW_LEGAL_AGE: { field, message: 'User is not 18 above.' },
  INVALID_STRING: { field, message: `${field} should be a string and not empty.` },
  VERIFICATION_CODE_SAVING_ERROR: { message: 'A problem occured while saving the verification code in our database. Please try again later.' },
  VERIFICATION_CODE_SENDING_ERROR: { message: 'A problem occured while sending the verification code to user email. Please try again later.' },
  INVALID_EXPIRED_CODE: { message: 'Invalid verification code or is already expired.' },
  VERIFICATION_ERROR: { message: 'A problem occured while verifying user account. Please try again later.' },
  VERIFICATION_SUCCESSFUL: { message: 'User account is verified successfuly.' },
  PROFILE_UPDATE_ERROR: { message: 'A problem occured while updating user profile. Please try again later.' },
  PROFILE_UPDATE_SUCCESSFUL: { message: 'User profile is updated successfully.' },
  INVALID_PARAMETER: { message: 'Invalid parameters.' },
  EMAIL_VERIFICATION_SENT: { message: 'Email verification code successfully sent.' },
  EMAIL_ALREADY_VERIFIED: { message: 'User email is already verified.' },
  INVALID_LAT_LONG: { field, message: 'Invalid latitude/longitude.' },
  INVALID_ROLE: { field, message: 'Invalid role or role is not defined.' },
  INVALID_NUMERIC_VALUE: { field, message: 'Invalid numeric value.' },
  START_BEFORE_END_ERROR: { field, message: 'Start date should be before end date.' },
  SPRINT_CREATED_SUCCESSFULLY: { message: 'User print successfully created.' }
})