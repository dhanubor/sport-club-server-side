const express = require('express');
const router = express.Router();
const { getDB } = require('../db');
const { ObjectId } = require('mongodb');
const authMiddleware = require('../middlewares/authMiddleware');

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
    totalPrice
  } = req.body;

  if (!userId || !courtId || !date || !slot || !totalPrice) {
    return res.status(400).json({ message: 'Missing fields' });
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
  };

  try {
    const db = getDB();
    const result = await db.collection('bookings').insertOne(booking);
    res.status(201).json({ message: 'Booking created', insertedId: result.insertedId });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create booking', error });
  }
});
// 🔹 GET /api/bookings/pending - Get logged-in user's pending bookings
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const db = getDB();
    const pendingBookings = await db.collection('bookings')
      .find({ userId: req.user.uid, status: 'pending' })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(pendingBookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get pending bookings', error });
  }
});
// 🔹 GET /api/bookings/confirmed - Get confirmed bookings of logged-in user
router.get('/confirmed', authMiddleware, async (req, res) => {
  try {
    const db = getDB();
    const confirmedBookings = await db.collection('bookings')
      .find({ userId: req.user.uid, status: 'confirmed' })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(confirmedBookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get confirmed bookings', error });
  }
});

// 🔹 DELETE /api/bookings/:id - Cancel booking by ID (delete from DB)
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }

  try {
    const db = getDB();

    // প্রথমে বুকিংটা খুঁজে বের করো, যেন কেউ অন্যের বুকিং ডিলিট করতে না পারে
    const booking = await db.collection('bookings').findOne({ _id: new ObjectId(id) });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // শুধু বুকিং মালিকই ডিলিট করতে পারবে
    if (booking.userId !== req.user.uid) {
      return res.status(403).json({ message: 'Unauthorized to delete this booking' });
    }

    // ডিলিট করো
    const result = await db.collection('bookings').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 1) {
      res.json({ message: 'Booking cancelled', deletedCount: 1 });
    } else {
      res.status(500).json({ message: 'Failed to cancel booking' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error });
  }
});

// 🔹 GET /api/bookings - Get all bookings of logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDB();
    const bookings = await db.collection('bookings')
      .find({ userId: req.user.uid })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get bookings', error });
  }
});

// 🔹 GET /api/bookings/:id - Get single booking by ID (for payment/details)
router.get('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }

  try {
    const db = getDB();
    const booking = await db.collection('bookings').findOne({ _id: new ObjectId(id) });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if current user is the owner
    if (booking.userId !== req.user.uid) {
      return res.status(403).json({ message: 'Unauthorized access to booking' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch booking', error });
  }
});

module.exports = router;

