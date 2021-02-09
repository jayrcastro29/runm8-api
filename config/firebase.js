const firebase = require('firebase-admin');
const serviceAccount = require('./firebase_key.json');

firebase.initializeApp({
  credential: firebase.credential.cert(serviceAccount)
})

const singleDevice = ({ data = {}, notification = {}, token }) => {
  let message = { data, notification, token }
  return firebase.messaging().send(message)
    .then( response => {
      console.log(response)
      return "Notification sent successfully"
    }).catch( error => {
      return error
    });
}

const multiDevice = ({ data, tokens }) => {
  let message = { data, tokens }
  return firebase.messaging().sendMulticast(message)
    .then( response => {
      console.log(response)
      return "Notification sent successfully"
    }).catch( error => {
      return error
    });
}

module.exports = {
  singleDevice,
  multiDevice
}
