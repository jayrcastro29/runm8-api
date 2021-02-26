const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

module.exports = () => Object.freeze({
  finish_run: function (distance){
    return `completed ${distance.toFixed(2)}km run.`
  },
  join_event: function (eventName){
    return `successfully joined the ${eventName} run challenge.`
  },
  finish_event: function (eventName){
    return `successfully completed the ${eventName} run challenge.`
  },
  DEFAULT_GENDERS: ['male', 'female'],
  DEFAULT_AVATARS: {
    female: `${env.AWS_S3}/users/PH/avatar/default_female_user_avatar.jpg`,
    male: `${env.AWS_S3}/users/PH/avatar/default_male_user_avatar.jpg`,
    undisclosed: `${env.AWS_S3}/users/PH/avatar/default_neutral_avatar.jpg`
  },
  FILE_PATHS: {
    event: 'events/PH/images',
    reward: 'events/PH/rewards',
    avatar: 'users/PH/avatar',
    badge: 'events/PH/badges',
    announcement: 'announcements',
    item: 'items',
    payment: 'events/PH/payments',
    run_submit: 'activities/PH/run_submission',
  },
  DEFAULT_AVATAR_KEYS: ['users/PH/avatar/default_female_user_avatar.jpg', 'users/PH/avatar/default_male_user_avatar.jpg'],
  ROLES: ['user', 'admin'],
  FB_VERIFY_TOKEN: function (appToken, userToken) {
    return `https://graph.facebook.com/debug_token?access_token=${appToken}&input_token=${userToken}`
  },
  FB_GET_APP_TOKEN: `https://graph.facebook.com/oauth/access_token?client_id=${env.FB_APP_ID}&client_secret=${env.FB_APP_SECRET}&grant_type=client_credentials`,
  EVENT_REG_ACTIVATION: function(userName, eventTitle){
   return {
      title: 'Payment Confirmation',
      body: `Hey ${userName}! Your payment has been confirmed. Thanks for joining ${eventTitle}.`
    }
  },
  EVENT_REG_REJECTED: function(eventTitle){
    return {
      title: 'Ops! Payment Declined',
      body: `There's a problem with your proof of payment for ${eventTitle}. Please login to the app and review.`
    }
  }
})