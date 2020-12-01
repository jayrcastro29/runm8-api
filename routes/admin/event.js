const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const event = require('../../controller/admin/event')
const category = require('../../controller/admin/category')
const entitlement = require('../../controller/admin/entitlement')

module.exports = (() => {

  route.post('/', isAuth.authenticated, isAuth.authorized(['admin']), event.createEvent )

  route.post('/:id/category', isAuth.authenticated, isAuth.authorized(['admin']), category.createEventCategory )

  route.post('/:id/package', isAuth.authenticated, isAuth.authorized(['admin']), entitlement.createEventPackage )

  route.post('/:id/package/:package_id/reward', isAuth.authenticated, isAuth.authorized(['admin']), entitlement.createPackageReward )

  route.put('/:registration_number/activation', isAuth.authenticated, isAuth.authorized(['admin']), event.activateUserRegistration )

  return route;
})();
