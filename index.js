const express = require('express');
const app = express();
const auth = require('./routes/auth');
const profile = require('./routes/profile');
const activity = require('./routes/activity');
const event = require('./routes/event');
const user = require('./routes/user');
const content = require('./routes/content');
const adminUser = require('./routes/admin/user');
const adminEvents = require('./routes/admin/event');
const adminRank = require('./routes/admin/rank');
const bodyParser = require('body-parser')
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json({ limit: '5mb', extended: true }))
app.use('/auth', auth);
app.use('/profile', profile);
app.use('/activities', activity);
app.use('/', event);
app.use('/users', user);
app.use('/contents', content);
app.use('/admin/users', adminUser);
app.use('/admin/events', adminEvents);
app.use('/admin/ranking', adminRank);

app.listen(PORT, () => console.log(`Running on port ${PORT}`));
