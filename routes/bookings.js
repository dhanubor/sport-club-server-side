const express = require('express')
const router = express.Router()
const { getDB } = require('../db')
const { ObjectId } = require('mongodb')
const authMiddleware = require('../middlewares/authMiddleware')
const isAdmin = require('../middlewares/isAdmin')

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
    return res.status(400).json({ message: 'Missing fields' })
  }

  const booking = {
    userId,
    userName,
    userEmail,
    courtId: new ObjectId(courtId),
    courtName,
    courtImage,
    date: new Date(date),
    slot,
    quantity,
    pricePerSession,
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
    res.status(500).json({ message: 'Failed to create booking', error })
  }
})

// 🔹 GET /api/bookings/admin/pending - Admin: all pending bookings
router.get('/admin/pending', authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB()
    const bookings = await db
      .collection('bookings')
      .find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .toArray()

    res.json(bookings)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to get pending bookings for admin', error })
  }
})
// 🔹 GET /api/bookings/admin/pending - Admin: all pending bookings
router.get('/admin/pending', authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB()
    const bookings = await db
      .collection('bookings')
      .find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .toArray()

    res.json(bookings)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to get pending bookings for admin', error })
  }
})
// 🔹 PATCH /api/bookings/approve/:id - Admin approves a booking
router.patch('/approve/:id', authMiddleware, isAdmin, async (req, res) => {
  const { id } = req.params

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid booking ID' })
  }

  try {
    const db = getDB()

    const result = await db
      .collection('bookings')
      .updateOne({ _id: new ObjectId(id) }, { $set: { status: 'confirmed' } })

    if (result.modifiedCount === 1) {
      res.json({ message: 'Booking approved' })
    } else {
      res.status(404).json({ message: 'Booking not found or already approved' })
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve booking', error })
  }
})
// 🔹 DELETE /api/bookings/reject/:id - Admin rejects a booking
router.delete('/reject/:id', authMiddleware, isAdmin, async (req, res) => {
  const { id } = req.params

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid booking ID' })
  }

  try {
    const db = getDB()
    const result = await db
      .collection('bookings')
      .deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 1) {
      res.json({ message: 'Booking rejected & deleted' })
    } else {
      res.status(404).json({ message: 'Booking not found' })
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to reject booking', error })
  }
})

// 🔹 GET /api/bookings/confirmed - Get confirmed bookings of logged-in user
// routes/bookings.js (Express Router)
router.get('/admin/confirmed', async (req, res) => {
  try {
    const db = getDB()
    const confirmedBookings = await db
      .collection('bookings')
      .find({ status: 'approved' }) // double check both
      .toArray()

    res.send(confirmedBookings)
  } catch (err) {
    res.status(500).send({ error: 'Failed to fetch confirmed bookings' })
  }
})
// Approve and make user member
router.patch(
  '/admin/approve/:id',
  authMiddleware,
  isAdmin,
  async (req, res) => {
    const bookingId = req.params.id
    const db = getDB()

    try {
      const booking = await db
        .collection('bookings')
        .findOne({ _id: new ObjectId(bookingId) })

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' })
      }

      await db
        .collection('bookings')
        .updateOne(
          { _id: new ObjectId(bookingId) },
          { $set: { status: 'approved' } }
        )

      await db
        .collection('users')
        .updateOne({ email: booking.userEmail }, { $set: { role: 'member' } })

      res.json({ message: 'Booking approved and user promoted to member' })
    } catch (error) {
      res.status(500).json({ message: 'Approval failed', error: error.message })
    }
  }
)

// 🔹 DELETE /api/bookings/:id - Cancel booking by ID (delete from DB)
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params

  try {
    const result = await getDB()
      .collection('bookings')
      .deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount > 0) {
      return res.send({ success: true })
    } else {
      return res.status(404).send({ error: 'Booking not found' })
    }
  } catch (err) {
    console.error(err)
    return res.status(500).send({ error: 'Internal Server Error' })
  }
})
router.patch('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params
  const { status } = req.body

  try {
    const result = await getDB()
      .collection('bookings')
      .updateOne({ _id: new ObjectId(id) }, { $set: { status } })

    if (result.modifiedCount > 0) {
      return res.send({ success: true })
    } else {
      return res
        .status(404)
        .send({ error: 'Booking not found or already updated' })
    }
  } catch (err) {
    console.error(err)
    return res.status(500).send({ error: 'Internal Server Error' })
  }
})

// 🔹 GET /api/bookings - Get all bookings of logged-in user
router.get('/', authMiddleware, async (req, res) => {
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

// 🔹 GET /api/bookings/:id - Get single booking by ID (for payment/details)
router.get('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid booking ID' })
  }

  try {
    const db = getDB()
    const booking = await db
      .collection('bookings')
      .findOne({ _id: new ObjectId(id) })

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    // Check if current user is the owner
    if (booking.userId !== req.user.uid) {
      return res.status(403).json({ message: 'Unauthorized access to booking' })
    }

    res.json(booking)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch booking', error })
  }
})

module.exports = router
