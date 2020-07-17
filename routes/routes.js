const express = require('express');
const routers = express.Router();

module.exports = (() => {

  routers.get('/', async function(req, res){
    res.status(200).send('success')
  })

  return routers;
})();
