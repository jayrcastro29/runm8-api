
module.exports = () => Object.freeze({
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
  },
  EVENT_REG_START: function(userName, eventTitle){
    return {
      title: 'Register Now!',
      body: `Hey ${userName}, Registration for ${eventTitle} is now available. Register Now!`
    }
  },
  EVENT_BEF_REG_END: function(userName, eventTitle){
    return {
      title: 'Last Chance to Register!',
      body: `Hey ${userName}, Today is the last day to register for ${eventTitle}. Register Now!`
    }
  },
  EVENT_START: function(userName, eventTitle){
    return {
      title: `Let's Run!`,
      body: `Hey ${userName}, today is the start of ${eventTitle}, let's go and run!`
    }
  },
  EVENT_BEF_END: function(userName, eventTitle){
    return {
      title: 'Last Lap!',
      body: `Hey ${userName}, you have only today to complete ${eventTitle}, keep on running!`
    }
  },
})
