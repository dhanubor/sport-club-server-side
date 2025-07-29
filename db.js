const { MongoClient } = require('mongodb')
const dotenv = require('dotenv')
dotenv.config()

const uri = process.env.MONGO_URI
const client = new MongoClient(uri)

function getDB() {
  const db = client.db('sportsclub')
  if (!db) throw new Error('Database not connected')
  return db
}

module.exports = { getDB }
