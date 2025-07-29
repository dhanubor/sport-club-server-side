const express = require('express')
const router = express.Router()
const { getDB } = require('../db')
const { ObjectId } = require('mongodb')
const authMiddleware = require('../middlewares/authMiddleware')
const isAdmin = require('../middlewares/isAdmin')

// 🔹 GET /api/bookings/pending?email=xyz - Get all pending bookings for a user
router.get('/pending', async (req, res) => {
  try {
    const email = req.query.email
    const db = getDB()

    const pendingBookings = await db
      .collection('bookings')
      .find({ userEmail: email, status: 'pending' })
      .sort({ createdAt: -1 })
      .toArray()

    res.json(pendingBookings)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to fetch pending bookings', error })
  }
})

// 🔹 POST /api/bookings - Create new booking
router.post('/', authMiddleware, async (req, res) => {
  const {
    userId,
    userName,
    userEmail,
    courtId,
    courtName,
    courtImage,
    date,
    slot,
    quantity,
    pricePerSession,
    totalPrice,
  } = req.body

  if (!userId || !courtId || !date || !slot || !totalPrice) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const selectedDate = new Date(date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (selectedDate < today) {
    return res.status(400).json({ message: 'Cannot book for past dates' })
  }

  const booking = {
    userId,
    userName,
    userEmail,
    courtId: new ObjectId(courtId),
    courtName,
    courtImage,
    date: selectedDate,
    slot,
    quantity: quantity || 1,
    pricePerSession: pricePerSession || 0,
    totalPrice,
    status: 'pending',
    payment: 'pay now',
    createdAt: new Date(),
  }

  try {
    const db = getDB()
    const result = await db.collection('bookings').insertOne(booking)
    res
      .status(201)
      .json({ message: 'Booking created', insertedId: result.insertedId })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to create booking', error: error.message })
  }
})
// 🔹 GET /api/bookings - Get all bookings of the logged-in user
router.get('/', async (req, res) => {
  try {
    const db = getDB()
    const bookings = await db
      .collection('bookings')
      .find({ userId: req.user.uid })
      .sort({ createdAt: -1 })
      .toArray()

    res.json(bookings)
  } catch (error) {
    res.status(500).json({ message: 'Failed to get bookings', error })
  }
})

// 🔹 DELETE /api/bookings/:id - Delete a booking (user can cancel)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDB()
    const result = await db.collection('bookings').deleteOne({
      _id: new ObjectId(req.params.id),
    })

    if (result.deletedCount > 0) {
      res.send({ success: true, deletedCount: result.deletedCount })
    } else {
      res.status(404).send({ success: false, message: 'Booking not found' })
    }
  } catch (error) {
    console.error('Error deleting booking:', error)
    res.status(500).send({ success: false, message: 'Server error', error })
  }
})
// /bookings/admin?status=confirmed
//admin all data
router.get('/admin', async (req, res) => {
  try {
    const db = getDB()
    const { status } = req.query

    const filter = {}
    if (status) {
      filter.status = status // e.g., pending, approve, confirm, reject
    }

    const bookings = await db
      .collection('bookings')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray()

    res.json(bookings)
  } catch (error) {
    console.error('Error fetching admin bookings:', error)
    res.status(500).json({ message: 'Failed to fetch bookings', error })
  }
})
router.patch('/admin/:id', async (req, res) => {
  const { id } = req.params
  const { status } = req.body

  try {
    const db = getDB()
    const result = await db
      .collection('bookings')
      .updateOne({ _id: new ObjectId(id) }, { $set: { status: status } })

    if (result.modifiedCount > 0) {
      res.json({ success: true, message: 'Status updated successfully' })
    } else {
      res.status(404).json({
        success: false,
        message: 'Booking not found or already updated',
      })
    }
  } catch (error) {
    console.error('Error updating booking status:', error)
    res
      .status(500)
      .json({ success: false, message: 'Failed to update status', error })
  }
})

router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const email = req.user.email
    const db = getDB()

    const pendingBookings = await db
      .collection('bookings')
      .find({ userEmail: email, status: 'pending' })
      .sort({ createdAt: -1 })
      .toArray()

    res.json(pendingBookings)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending bookings' })
  }
})
// Admin route to get all pending bookings
router.get('/pending-bookings',authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB()
    const pendingBookings = await db
      .collection('bookings')
      .find({ status: 'pending' })
      .sort({ createdAt: -1 }) // নতুন আগে
      .toArray()

    res.status(200).json(pendingBookings)
  } catch (error) {
    console.error('Error getting pending bookings:', error)
    res.status(500).json({ message: 'Internal Server Error' })
  }
})
//GET /bookings/used?email=joydhanu98@gmail.com&status=confirmed
router.get('/used', async (req, res) => {
  try {
    const db = getDB()

    const { email, status } = req.query

    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }

    // Filter তৈরি করা
    const filter = { userEmail: email }

    if (status) {
      filter.status = status // যদি কুয়েরি স্ট্যাটাস আসে, তা হলে সেটি অ্যাড করো
    } else {
      filter.status = 'pending' // ডিফল্টভাবে 'used' স্ট্যাটাস
    }

    const usedBookings = await db
      .collection('bookings')
      .find(filter)
      .sort({ createdAt: -1 }) // সর্বশেষ আগে
      .toArray()

    res.json(usedBookings)
  } catch (error) {
    console.error('Error fetching used bookings:', error)
    res.status(500).json({ message: 'Failed to fetch used bookings' })
  }
})
router.get('/:id', async (req, res) => {
  try {
    const db = getDB()
    const bookingId = req.params.id

    const booking = await db
      .collection('bookings')
      .findOne({ _id: new ObjectId(bookingId) })

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    res.json(booking)
  } catch (error) {
    console.error('Error fetching booking by ID:', error)
    res.status(500).json({ message: 'Failed to fetch booking', error })
  }
})

module.exports = router
