const express = require('express');
const route = express.Router();
const users = require('../controller/user')

module.exports = (() => {

  route.post('/sign_up', users.signUp )

  route.post('/sign_in', users.signIn )
  
  route.post('/email_verification/:id/code/:code', users.verifyUserEmail )

  route.get('/email_verification_code/:email', users.sendEmailCode )

  route.get('/email_availability/:email', users.checkEmailAvailability )

  return route;
})();
