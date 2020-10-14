const express = require('express');
const route = express.Router();
const isAuth = require('../../services/isAuth')
const item = require('../../controller/admin/item')

module.exports = (() => {

  route.post('/item_rewards', isAuth.authenticated, isAuth.authorized(['admin']), item.createItem )

  route.get('/item_rewards', isAuth.authenticated, isAuth.authorized(['admin']), item.getItemRewards )

  route.get('/item_reward/:id', isAuth.authenticated, isAuth.authorized(['admin']), item.getItemReward )

  route.post('/item_reward/:id', isAuth.authenticated, isAuth.authorized(['admin']), item.deleteItem )

  return route;
})();