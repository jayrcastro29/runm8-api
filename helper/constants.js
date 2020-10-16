
module.exports = () => Object.freeze({
  finish_run: function (distance){
    return `completed ${distance.toFixed(2)}km run.`
  },
  join_event: function (eventName){
    return `successfully joined the ${eventName} run challenge.`
  },
  finish_event: function (eventName){
    return `successfully completed the ${eventName} run challenge.`
  }
})