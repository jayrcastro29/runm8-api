const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const registration = require('../controller/registration')

module.exports = (() => {

  route.post('/:event_id/category/:category_id/package/:package_id',
            isAuth.authenticated, isAuth.authorized(['user']),
            registration.joinEvent )

  route.get('/:registration_id', isAuth.authenticated, isAuth.authorized(['user']), registration.getEventRegistrationDetails )

  route.put('/:registration_id', isAuth.authenticated, isAuth.authorized(['user']), registration.updateRegDetails )

  route.post('/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), registration.uploadPaymentProof )

  route.get('/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), registration.getPaysum )

  return route;
})();
