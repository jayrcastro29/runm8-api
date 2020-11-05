const express = require('express');
const route = express.Router();
const schedule = require('node-schedule');
const rank = require('../../controller/admin/rank')

module.exports = (() => {

  let reset = '00 00 00 * * *'
  schedule.scheduleJob('*/3 * * * * *', async function(){
    console.log('asdasd')
    await rank.checkSeasonReset()
  });
 

  return route;
})();
