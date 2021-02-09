const express = require('express');
const app = express();
const auth = require('./routes/auth');
const profile = require('./routes/profile');
const activity = require('./routes/activity');
const event = require('./routes/event');
const user = require('./routes/user');
const content = require('./routes/content');
const device = require('./routes/device');
const admin_user = require('./routes/admin/user');
const admin_events = require('./routes/admin/event');
const client_info = require('./routes/admin/client');
const admin_user_activity = require('./routes/admin/user_activity');
const participants = require('./routes/admin/participant');
const firebase = require('./config/firebase')
const bodyParser = require('body-parser')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const PORT = process.env.PORT || 3000;
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

app.use(cors({
  origin: env.WEB_ADMIN,
  preflightContinue: true,
  credentials: true
}))

app.use(cookieParser())
app.use(bodyParser.json({ limit: '5mb', extended: true }))
app.use('/health', (req, res) => {
  res.status(200).send({})
});
app.use('/auth', auth);
app.use('/profile', profile);
app.use('/activities', activity);
app.use('/', event);
app.use('/users', user);
app.use('/contents', content);
app.use('/admin/users', admin_user);
app.use('/admin/events', admin_events);
app.use('/admin/user_activities', admin_user_activity);
app.use('/admin/participants', participants)
app.use('/app', client_info)
app.use('/devices', device)
app.listen(PORT, () => console.log(`Running on port ${PORT}`));

app.post('/test/notification', async (req, res) => {
  const token = 'f0DkTYloQia_0nfJXLzBd3:APA91bGPG5Ga-7OvlmhXy9DUxsEUEDLyaKtQPgjgcj_-Sx125xVGvaa2LTHfLtFU60e7CKb1I5DmGSF0fnIp5SpNEc68pXIvMuzBh1VbCxxENfJ6tMW02CJDyV7NRcntNVpEzI8t81SL'
  const notification = {
    title: 'TEST NEW',
    body: 'IGNORE THIS TEST NOTIFICATION'
  }
  
  const response = await firebase.singleDevice({ token, notification })
  res.send(response)
})
