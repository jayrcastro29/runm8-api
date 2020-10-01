
module.exports = () => Object.freeze({
  finish_run: function (distance){
    return `You have completed ${distance} km run.`
  },
  join_event: function (eventName){
    return `You have successfully joined the ${eventName} run challenge.`
  },
  finish_event: function (eventName){
    return `You have successfully completed the ${eventName} run challenge.`
  }
})