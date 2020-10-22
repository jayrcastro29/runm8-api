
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
    female: 'https://res.cloudinary.com/carchie/image/upload/v1600854840/female_x8n2sf.png',
    male: 'https://res.cloudinary.com/carchie/image/upload/v1600854840/male_oawrg5.png'
  },
  FILE_PATHS: {
    event: '/events/PH/images',
    avatar: '/users/PH/avatar'
  }
})