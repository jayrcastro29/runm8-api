const express = require('express');
const app = express();
const auth = require('./routes/auth');
const profile = require('./routes/profile');
const activity = require('./routes/activity');
const bodyParser = require('body-parser')
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json())
app.use('/auth', auth);
app.use('/profile', profile);
app.use('/activities', activity);
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
