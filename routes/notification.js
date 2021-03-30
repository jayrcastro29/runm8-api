const express = require('express');
const route = express.Router();
const schedule = require('node-schedule')
const notification = require('../controller/notification')

module.exports = (() => {

  // // runs everyday at 8AM PH TIME
  // schedule.scheduleJob('0 0 0 * * *', async function(){
  //   await notification.eventRegStart()
  //   await notification.eventBefRegEnd()
  //   await notification.eventStart()
  //   await notification.eventEnd()
  // });

  return route;
})();
