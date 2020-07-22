const express = require('express');
const route = express.Router();
const users = require('../controller/user')

module.exports = (() => {

  route.post('/sign_up', users.signUp )

  route.post('/sign_in', users.signIn )

  return route;
})();
