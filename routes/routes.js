const express = require('express');
const routers = express.Router();
const users = require('../controller/user')

module.exports = (() => {

  routers.post('/register', users.create )

  return routers;
})();
