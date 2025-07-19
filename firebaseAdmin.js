const admin = require('firebase-admin');
const serviceAccount = require('./sportaclub.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;
