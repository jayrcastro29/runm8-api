const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const participant = require('../../controller/admin/participant')

module.exports = (() => {

  route.get('/:registration_id', isAuth.authenticated, isAuth.authorized(['admin']), participant.getParticipantRewards )

  route.get('/:registration_id/logs', isAuth.authenticated, isAuth.authorized(['admin']), participant.getParticipantRaceLogs )

  return route;
})();
