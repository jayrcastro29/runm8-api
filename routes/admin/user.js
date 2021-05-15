const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const user = require('../../controller/admin/user')

module.exports = (() => {

  route.get('/', isAuth.authenticated, isAuth.authorized(['admin']), user.getAllUsers )

  route.get('/new_users', isAuth.authenticated, isAuth.authorized(['admin']), user.getNewActiveUsers )

  route.get('/user_analytics', isAuth.authenticated, isAuth.authorized(['admin']), user.getUserRegistrationPerDay )

  route.get('/emails', isAuth.authenticated, isAuth.authorized(['admin']), user.getUserEmails )

  route.get('/leaderboards', isAuth.authenticated, isAuth.authorized(['admin']), user.getLeaderboards )

  route.get('/:id', isAuth.authenticated, isAuth.authorized(['admin']), user.getUserById )

  route.put('/:id', isAuth.authenticated, isAuth.authorized(['admin']), user.updateUser )

  route.put('/:id/deactivate', isAuth.authenticated, isAuth.authorized(['admin']), user.deactivateUser )

  route.put('/:id/activate', isAuth.authenticated, isAuth.authorized(['admin']), user.activateUser )

  route.delete('/:id', isAuth.authenticated, isAuth.authorized(['admin']), user.deleteUser )

  route.put('/:id/password', isAuth.authenticated, isAuth.authorized(['admin']), user.changeUserPassword )

  route.get('/:id/sprints', isAuth.authenticated, isAuth.authorized(['admin']), user.getUserSprints )

  return route;
})();
