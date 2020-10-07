const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const contentController = require('../controller/content')

module.exports = (() => {

  route.post('/announcements', isAuth.authenticated, isAuth.authorized(['admin']), contentController.createAnnouncement )

  route.get('/announcements', isAuth.authenticated, isAuth.authorized(['user', 'admin']), contentController.getAnnouncements )

  return route;
})();
