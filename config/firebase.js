const firebase = require('firebase-admin');
const serviceAccount = require('./firebase_key.json');

firebase.initializeApp({
  credential: firebase.credential.cert(serviceAccount)
})

const singleDevice = ({ data = {}, notification = {}, token }) => {
  let message = { data, notification, token }
  return firebase.messaging().send(message)
    .then( response => {
      return { status: 200, response }
    }).catch( error => {
      return { error }
    });
}

const sendTopic = ({ data = {}, notification = {}, topic = '' }) => {
  let message = { data, notification, topic }
  return firebase.messaging().send(message)
    .then( response => {
      return { status: 200, response }
    }).catch( error => {
      return { error }
    });
}

const multiDevice = ({ data, notification = {}, tokens }) => {
  let message = { data, tokens, notification }
  return firebase.messaging().sendMulticast(message)
    .then( response => {
      return { status: 200, response }
    }).catch( error => {
      return { error }
    });
}

const subscribeTokens = ({ tokens = [], topic }) => {
  return firebase.messaging().subscribeToTopic(tokens, topic)
  .then(function(response) {
    return { status: 200, response }
  })
  .catch(function(error) {
    return { error }
  });
}

const unsubscribeTokens = ({ tokens = [], topic }) => {
  return firebase.messaging().unsubscribeFromTopic(tokens, topic)
  .then(function(response) {
    return { status: 200, response }
  })
  .catch(function(error) {
    return { error }
  });
}

module.exports = {
  singleDevice,
  multiDevice,
  subscribeTokens,
  unsubscribeTokens,
  sendTopic
}
