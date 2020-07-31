const express = require('express');
const app = express();
const auth = require('./routes/auth');
const profile = require('./routes/profile');
const bodyParser = require('body-parser')
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json())
app.use('/auth', auth);
app.use('/profile', profile);
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
