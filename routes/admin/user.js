const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const user = require('../../controller/admin/user')

module.exports = (() => {

  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), user.getAllUsers )

  route.get('/:id', isAuth.authenticated, isAuth.authorized(['admin']), user.getUserById )

  route.put('/:id/person', isAuth.authenticated, isAuth.authorized(['admin']), user.updatePerson )

  route.put('/:id/address', isAuth.authenticated, isAuth.authorized(['admin']), user.updateAddress )

  route.put('/:id/deactivate', isAuth.authenticated, isAuth.authorized(['admin']), user.deactivateUser )

  route.put('/:id/activate', isAuth.authenticated, isAuth.authorized(['admin']), user.activateUser )

  route.delete('/:id', isAuth.authenticated, isAuth.authorized(['admin']), user.deleteUser )

  route.put('/:id/password', isAuth.authenticated, isAuth.authorized(['admin']), user.changeUserPassword )

  route.get('/leaderboards', isAuth.authenticated, isAuth.authorized(['admin']), user.getLeaderboards )

  return route;
})();
