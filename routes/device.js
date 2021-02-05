const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const device = require('../controller/device')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['user']), device.saveDeviceInfo )

  return route;
})();
