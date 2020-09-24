const express = require('express');
const route = express.Router();
const auth = require('../controller/auth')

module.exports = (() => {

  route.post('/sign_up', auth.signUp )

  route.post('/sign_in', auth.signIn )
  
  route.put('/email_verification/:id/code/:code', auth.verifyUserEmail )

  route.get('/email_verification_code/:email', auth.sendEmailCode )

  route.get('/email_availability/:email', auth.checkEmailAvailability )

  return route;
})();
