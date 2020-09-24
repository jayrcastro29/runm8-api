
// response messages

module.exports = (field = '', field2 = '') => Object.freeze({
  FIELD_REQUIRE: { field, message: `${field} is required.` },
  INVALID_EMAIL: { field, message: 'Invalid email.' },
  INVALID_PASSWORD: {
    field,
    message: 'Password should be atleast 8 characters long, has atleast one uppercase and lowercase letter, a number and a special character (@$!%*?&#).'
  },
  NOT_EXIST: { message: `${field} does not exist!`, status: 404 },
  INVALID_LOGIN: { message: 'Invalid login credentials.', status: 401 },
  INVALID_DATE: { field, message: 'Invalid date.' },
  INVALID_GENDER: { field, message: 'Invalid gender or is not yet define to the current options.' },
  INVALID_AVATAR_URL: { field, message: 'Invalid url or url is not secured (https).' },
  INVALID_ZIPCODE: { field, message: 'Invalid zip code.' },
  ACCESS_DENIED: { message: 'Authentication Error: You do not have correct privilege to perform this operation.', status: 401 },
  TOKEN_EXPIRED: { message: 'Authentication Error: Your token has already expired.', status: 401 },
  BELOW_LEGAL_AGE: { field, message: 'User is not 18 above.' },
  INVALID_STRING: { field, message: `${field} should be a string and not empty.` },
  VERIFICATION_CODE_SAVING_ERROR: { message: 'A problem occured while saving the verification code in our database.', status: 500 },
  VERIFICATION_CODE_SENDING_ERROR: { message: 'A problem occured while sending the verification code to user email.', status: 500 },
  INVALID_EXPIRED_CODE: { message: 'Invalid verification code or is already expired.', status: 422 },
  VERIFICATION_ERROR: { message: 'A problem occured while verifying user account. Please try again later.', status: 500 },
  VERIFICATION_SUCCESSFUL: { message: 'User account is verified successfuly.', status: 200 },
  PROFILE_UPDATE_ERROR: { message: 'A problem occured while updating user profile. Please try again later.', status: 500 },
  PROFILE_UPDATE_SUCCESSFUL: { message: 'User profile is updated successfully.', status: 200 },
  INVALID_PARAMETER: { message: 'Invalid parameters.', status: 422 },
  EMAIL_VERIFICATION_SENT: { message: 'Email verification code successfully sent.', status: 200 },
  EMAIL_ALREADY_VERIFIED: { message: 'User email is already verified.', status: 409 },
  INVALID_LAT_LONG: { field, message: 'Invalid latitude/longitude.' },
  INVALID_ROLE: { field, message: 'Invalid role or role is not defined.' },
  INVALID_NUMERIC_VALUE: { field, message: 'Invalid numeric value.' },
  END_AFTER_START_ERROR: { field, message: `${field} should be after ${field2}.` },
  SPRINT_CREATED_SUCCESSFUL: { message: 'User sprint successfully created.', status: 200 },
  INVALID_SPRINT_TYPE: { field, message: 'Invalid sprint type.' },
  EVENT_CREATED_SUCCESSFUL: { message: 'Event successfully created.', status: 200 },
  INVALID_ARRAY_VALUE: { field, message: 'Invalid array or array length is lesser than the minimum or greather than the maximum.' },
  INVALID_NATURAL_NUMBER: { field, message: 'Number should not have a negative value.' },
  INVALID_REWARD_TYPE: { field, message: 'Invalid reward type or reward type is not defined.' },
  ERROR_NOT_FOUND: { message: `${field} not found.`, status: 404 },
  EVENT_REGISTRATION_SUCCESSFUL: {
    message: 'Event registration successful!',
    status: 200
  },
  INVALID_BOOLEAN_VALUE: { field, message: 'Invalid boolean value.'},
  EVENT_ALREADY_JOINED: { status: 409, message: 'You have already joined the event.' },
  DUPLICATE_VALUE_ERROR: { field, message: `${field} value should be unique.` },
  EVENT_REG_DATES_ERROR: { field, message: `${field} should not be after the ${field2}.` },
  DATE_BEFORE_NOW: { field, message: `${field} should be later than the current date and time.` },
  INVALID_OR_NOT_DEFINED: { field, message: `${field} value is invalid or not defined.`},
  EMAIL_ALREADY_TAKEN: { status: 409, message: 'Email is already taken.' },
  EMAIL_AVAILABLE: { status: 200, message: 'Email is available.' },
  INVALID_MOBILE_NUMBER: { field, message: 'Invalid mobile number.'},
  EXISTING_REGISTRATION_PENDING: { status: 409, message: 'You have a pending registration with this event, please check your email for completion.' },
  EVENT_REGISTRATION_PENDING: {
    message: 'Event registration pending. Please check your email for the instruction to complete your event registration.',
    status: 202
  },
  INVALID_BADGE_TYPE: { field, message: 'Invalid reward type or reward type is not defined.' },
  USER_FOLLOWED_SUCCESSFUL: { message: 'User followed successfully.', status: 200 },
  USER_ALREADY_FOLLOWED: { message: 'You already followed this user.', status: 409 },
  ERROR_FOLLOWING_SELF: { message: 'You cannot follow yourself.', status: 500 }
})