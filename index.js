const express = require('express');
const app = express();
const routers = require('./routes/routes');
const bodyParser = require('body-parser')
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json())
app.use('/api', routers);
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
