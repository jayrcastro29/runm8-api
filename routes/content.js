const express = require('express');
const route = express.Router();
const isAuth = require('../services/isAuth')
const item = require('../controller/item')
const announcement = require('../controller/announcement')
const image = require('../controller/image')
const bank = require('../controller/admin/bank')

module.exports = (() => {

  route.post('/announcements', isAuth.authenticated, isAuth.authorized(['admin']), announcement.createAnnouncement )

  route.get('/announcements', isAuth.authenticated, isAuth.authorized(['user', 'admin']), announcement.getAnnouncements )
  
  route.put('/announcements/:id/deactivate', isAuth.authenticated, isAuth.authorized(['admin']), announcement.deactivateAnnouncement )

  route.put('/announcements/:id/activate', isAuth.authenticated, isAuth.authorized(['admin']), announcement.activateAnnouncement )

  route.post('/item_rewards', isAuth.authenticated, isAuth.authorized(['admin']), item.createItem )

  route.get('/item_rewards', isAuth.authenticated, isAuth.authorized(['user', 'admin']), item.getItemRewards )

  route.get('/item_reward/:id', isAuth.authenticated, isAuth.authorized(['user', 'admin']), item.getItemReward )

  route.delete('/item_reward/:id', isAuth.authenticated, isAuth.authorized(['admin']), item.deleteItem )

  route.post('/item_reward/:id/purchase', isAuth.authenticated, isAuth.authorized(['user', 'admin']), item.purchaseItem )

  route.post('/image/upload', isAuth.authenticated, isAuth.authorized(['admin']), image.uploadImage )
  
  route.delete('/image/:id', isAuth.authenticated, isAuth.authorized(['admin']), image.deleteImage )
  
  route.post('/image/static_upload', isAuth.authenticated, isAuth.authorized(['admin']), image.uploadStaticImage )

  route.get('/bankings', isAuth.authenticated, isAuth.authorized(['user', 'admin']), bank.getAllByType )

  route.post('/bankings', isAuth.authenticated, isAuth.authorized(['admin']), bank.createBankDetails )

  return route;
})();
