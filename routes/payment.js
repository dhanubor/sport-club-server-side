// routes/payment.js

const express = require('express')
const router = express.Router()
const Stripe = require('stripe')
const { ObjectId } = require('mongodb')
const { getDB } = require('../db')
const authMiddleware = require('../middlewares/authMiddleware')
require('dotenv').config()

const stripe = Stripe(process.env.STRIPE_SECRET_KEY)

// 🔹 ১. Create Payment Intent
router.post('/create-payment-intent', authMiddleware, async (req, res) => {
  const { totalPrice } = req.body

  if (!totalPrice) {
    return res.status(400).json({ message: 'Total price is required' })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100),
      currency: 'usd',
      payment_method_types: ['card'],
    })

    res.send({ clientSecret: paymentIntent.client_secret })
  } catch (error) {
    console.error('Error creating payment intent:', error.message)
    res
      .status(500)
      .json({ message: 'Stripe PaymentIntent error', error: error.message })
  }
})

// 🔹 ২. Confirm Payment এবং Booking আপডেট
router.post('/confirm', authMiddleware, async (req, res) => {
  const { bookingId, transactionId } = req.body

  if (!bookingId || !transactionId) {
    return res
      .status(400)
      .json({ message: 'Booking ID and Transaction ID required' })
  }

  try {
    const db = getDB()

    const result = await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          payment: 'paid',
          transactionId,
          paidAt: new Date(),
        },
      }
    )

    if (result.modifiedCount > 0) {
      res.json({ message: 'Payment recorded successfully' })
    } else {
      res.status(404).json({ message: 'Booking not found or already updated' })
    }
  } catch (error) {
    console.error('Error confirming payment:', error.message)
    res
      .status(500)
      .json({ message: 'Failed to confirm payment', error: error.message })
  }
})
// GET /api/payments
router.get('/', async (req, res) => {
  try {
    const db = getDB()
    const email = req.query.email?.trim()

    const filter = {
      status: 'confirmed',
      transactionId: { $exists: true },
    }

    if (email) {
      filter.userEmail = email // ✅ ঠিক এই লাইন
    }

    const payments = await db
      .collection('bookings')
      .find(filter)
      .sort({ date: -1 })
      .toArray()

    res.json(payments)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch payments', error })
  }
})

module.exports = router
