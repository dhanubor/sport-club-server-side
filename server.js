const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { MongoClient } = require('mongodb')
dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

// Connect to MongoDB
const uri = process.env.MONGO_URI
const client = new MongoClient(uri)

// Import routes
const courtsRoutes = require('./routes/courts')
const bookingsRoutes = require('./routes/bookings')
const usersRoutes = require('./routes/users')
const paymentRoutes = require('./routes/payment')
const statsRoutes = require('./routes/stats')
const announcementRoutes = require('./routes/announcementRoutes')
const coupons = require('./routes/coupons')

// Route registration
app.use('/api/courts', courtsRoutes)
app.use('/api/bookings', bookingsRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/payment', paymentRoutes)
app.use('/api/admin', announcementRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/coupons', coupons)

app.get('/', (req, res) => {
  res.send('Sports Club Management API is running')
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () =>
  console.log(`Server running on port http://localhost:${PORT}`)
)
