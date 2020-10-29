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
    male: `${env.AWS_S3}/users/PH/avatar/default_male_user_avatar.jpg`
  },
  FILE_PATHS: {
    event: 'events/PH/images',
    avatar: 'users/PH/avatar'
  },
  ROLES: ['user', 'admin']
})