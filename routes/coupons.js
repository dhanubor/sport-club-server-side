const express = require('express')
const { ObjectId } = require('mongodb')
const { getDB } = require('../db') // তুমি যেটা ব্যবহার করছো
const authMiddleware = require('../middlewares/authMiddleware')
const isAdmin = require('../middlewares/isAdmin')
const router = express.Router()

// 🔹 Get all coupons
router.get('/', async (req, res) => {
  try {
    const db = getDB()
    const coupons = await db.collection('coupons').find().toArray()
    res.json(coupons)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to fetch coupons', error: error.message })
  }
})

// ✅ POST /api/coupons/apply
router.post('/apply', async (req, res) => {
  const { code, originalPrice } = req.body

  if (!code || !originalPrice) {
    return res.status(400).json({ message: 'Missing code or price' })
  }

  const db = getDB()

  try {
    const coupon = await db.collection('coupons').findOne({ code })

    if (!coupon) {
      return res.status(400).json({ message: 'Invalid coupon code' })
    }

    if (!coupon.isActive) {
      return res.status(400).json({ message: 'Coupon is not active' })
    }

    const now = new Date()
    const expiresAt = new Date(coupon.expiresAt)

    if (expiresAt < now) {
      return res.status(400).json({ message: 'Coupon expired' })
    }

    const price = parseFloat(originalPrice)
    if (isNaN(price)) {
      return res.status(400).json({ message: 'Invalid original price' })
    }

    const discount = (price * parseFloat(coupon.discountPercentage)) / 100

    const discountedPrice = price - discount

    res.json({
      originalPrice: price,
      discount: Number(discount.toFixed(2)),
      discountedPrice: Number(discountedPrice.toFixed(2)),
      discountPercentage: coupon.discountPercentage,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to apply coupon',
      error: error.message,
    })
  }
})

// 🔹 Create a new coupon
router.post('/',authMiddleware, isAdmin, async (req, res) => {
  const { code, discountPercentage, expiresAt } = req.body

  if (!code || !discountPercentage || !expiresAt) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  try {
    const db = getDB()
    const coupon = {
      code,
      discountPercentage,
      expiresAt: new Date(expiresAt),
      isActive: true,
      createdAt: new Date(),
    }

    const result = await db.collection('coupons').insertOne(coupon)
    res
      .status(201)
      .json({ message: 'Coupon created', insertedId: result.insertedId })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to create coupon', error: error.message })
  }
})

// 🔹 Delete a coupon
router.delete('/:id',authMiddleware, isAdmin, async (req, res) => {
  const id = req.params.id

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid ID format' })
  }

  try {
    const db = getDB()
    const result = await db
      .collection('coupons')
      .deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Coupon not found' })
    }

    res.json({ message: 'Coupon deleted successfully' })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to delete coupon', error: error.message })
  }
})

// 🔹 Update a coupon
router.patch('/:id',authMiddleware, isAdmin, async (req, res) => {
  const id = req.params.id
  const { code, discountPercentage, expiresAt, isActive } = req.body

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid ID format' })
  }

  const updateData = {}

  if (code !== undefined) updateData.code = code
  if (discountPercentage !== undefined)
    updateData.discountPercentage = discountPercentage
  if (expiresAt !== undefined) updateData.expiresAt = new Date(expiresAt)
  if (isActive !== undefined) updateData.isActive = isActive

  try {
    const db = getDB()
    const result = await db
      .collection('coupons')
      .updateOne({ _id: new ObjectId(id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Coupon not found' })
    }

    res.json({ message: 'Coupon updated successfully' })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to update coupon', error: error.message })
  }
})

module.exports = router
