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
const notifications = require('./routes/notification');
const registration = require('./routes/registration');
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
app.use('/notifications', notifications)
app.use('/registrations', registration)
app.listen(PORT, () => console.log(`Running on port ${PORT}`));

app.post('/test/notification', async (req, res) => {
  const token = 'dv6HKfMNT2e_5CquxlzrFD:APA91bFsJLWsit5JITu6NSghNDOX8yGvqab8bTLbw6Hd5xR_JiG8n6Npyld239kdpOW-tiXM29DtDuBJzP9HvzgqFA02z5xGQ3eCi0jIJJTuCdHdLhMvL3byU9GXDn2SKthz0fq7xR35'
  const notification = {
    title: 'ITZZ A PRANK',
    body: 'SALAMAT SHOPEE'
  }

  const data = {
    sample: 'asdasdasd'
  }

  // const response = await firebase.singleDevice({ token, notification })
  const response = await firebase.sendTopic({ topic: 'all_users', notification, data })
  res.send(response)
})
