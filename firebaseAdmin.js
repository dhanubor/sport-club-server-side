const admin = require('firebase-admin')

const decodedKey = Buffer.from(process.env.FIREBASE_KEY, 'base64').toString(
  'utf8'
)
const serviceAccount = JSON.parse(decodedKey)

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
})

module.exports = admin
