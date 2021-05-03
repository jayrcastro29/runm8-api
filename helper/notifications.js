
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
  EVENT_REG_START: function(eventTitle){
    return {
      title: 'Register Now!',
      body: `Hey Runm8! Registration for ${eventTitle} is now available. Register Now!`
    }
  },
  EVENT_BEF_REG_END: function(eventTitle){
    return {
      title: 'Last Chance to Register!',
      body: `Hey Runm8! Today is the last day to register for ${eventTitle}. Register Now!`
    }
  },
  EVENT_START: function(eventTitle){
    return {
      title: `Let's Run!`,
      body: `Hey Runm8! Today is the start of ${eventTitle}, let's go and run!`
    }
  },
  EVENT_BEF_END: function(eventTitle){
    return {
      title: 'Last Lap!',
      body: `Hey Runm8! You have only today to complete ${eventTitle}, keep on running!`
    }
  },
  EVENT_FREE_REG: function(userName, eventTitle){
    return {
      title: 'Registration Confirmed',
      body: `Hey ${userName}! Your free registration to ${eventTitle} has been successful.`
    }
  },
  EVENT_PAID_REG_PENDING: function(userName, eventTitle){
    return {
      title: 'Registration Pending',
      body: `Hey ${userName}! You have a pending registration to ${eventTitle}.`
    }
  },
})
