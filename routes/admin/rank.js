const express = require('express');
const route = express.Router();
const schedule = require('node-schedule');
const rank = require('../../controller/admin/rank')

module.exports = (() => {

  let reset = '1,3,5 00 00 * * *' // runs 12:00:01, 12:00:03, 12:00:05 every midnight
  schedule.scheduleJob(reset, async function(){
    console.log('Running scheduled job for checking and updating season...', new Date())
    await rank.checkSeasonReset()
  });
 
  return route;
})();
