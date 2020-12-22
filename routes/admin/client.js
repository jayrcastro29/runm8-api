const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const client = require('../../controller/client')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['admin']), client.createClientInfo )

  route.put('/', isAuth.authenticated, isAuth.authorized(['admin']), client.updateClientInfo )

  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), client.getClientInfo )

  return route;
})();
