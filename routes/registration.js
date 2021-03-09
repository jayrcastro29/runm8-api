const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const registration = require('../controller/registration')

module.exports = (() => {

  route.post('/:event_id/category/:category_id/package/:package_id',
            isAuth.authenticated, isAuth.authorized(['user']),
            registration.joinEvent )

  route.get('/:registration_id', isAuth.authenticated, isAuth.authorized(['user']), registration.getEventRegistrationDetails )

  route.post('/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), registration.uploadPaymentProof )

  route.get('/:event_id/payment', isAuth.authenticated, isAuth.authorized(['user']), registration.getPaysum )

  route.get('/:registration_id/participant', isAuth.authenticated, isAuth.authorized(['user']), registration.getParticipantInfo )

  return route;
})();
