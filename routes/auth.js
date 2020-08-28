const express = require('express');
const route = express.Router();
const users = require('../controller/user')

module.exports = (() => {

  route.post('/sign_up', users.signUp )

  route.post('/sign_in', users.signIn )
  
  route.post('/verify_email', users.verifyAccount )

  route.get('/send_verification_code/:email', users.sendEmailCode )

  route.get('/check_email/:email', users.checkEmail )

  return route;
})();
