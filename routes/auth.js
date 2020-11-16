const express = require('express');
const route = express.Router();
const auth = require('../controller/auth')
const isAuth = require('../services/isAuth')

module.exports = (() => {

  route.post('/sign_up', auth.signUp )
  
  route.post('/sign_in', auth.signIn )
  
  route.post('/facebook/sign_in', auth.signInViaFB )

  route.put('/email_verification/:id/code/:code', auth.verifyUserEmail )

  route.get('/email_verification_code/:email', auth.sendEmailCode )

  route.get('/email_availability/:email', auth.checkEmailAvailability )

  route.put('/password', isAuth.authenticated, isAuth.isNormalAccount, auth.changePassword )

  route.get('/reset_password_verification/:email', isAuth.isNormalAccount, auth.getResetPwCode )

  route.post('/reset_password_verification/:email/code/:code', isAuth.isNormalAccount, auth.verifyResetPwCode )

  route.patch('/password', isAuth.authenticated, isAuth.isNormalAccount, auth.resetPassword )

  return route;
})();
