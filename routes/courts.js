const express = require('express')
const router = express.Router()
const { getDB } = require('../db')
const { ObjectId } = require('mongodb')
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// ✅ GET All Courts (with pagination)
router.get('/', async (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 6
  const skip = (page - 1) * limit

  try {
    const db = getDB()
    const courts = await db
      .collection('courts')
      .find()
      .skip(skip)
      .limit(limit)
      .toArray()
    const total = await db.collection('courts').countDocuments()

    res.json({
      data: courts,
      page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch courts', error })
  }
})

// ✅ GET Single Court by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const db = getDB()
    const court = await db
      .collection('courts')
      .findOne({ _id: new ObjectId(id) })
    if (!court) {
      return res.status(404).json({ message: 'Court not found' })
    }
    res.json(court)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch court', error })
  }
})

// ✅ Add New Court (Admin only)
router.post('/',authMiddleware,adminMiddleware, async (req, res) => {
  const {
    name,
    type,
    image,
    description,
    pricePerSession,
    availableSlots,
    amenities,
    location,
    isActive,
  } = req.body

  if (
    !name ||
    !type ||
    !image ||
    !description ||
    !pricePerSession ||
    !availableSlots ||
    !location
  ) {
    return res.status(400).json({ message: 'Missing fields' })
  }

  const newCourt = {
    name,
    type,
    image,
    description,
    pricePerSession,
    availableSlots,
    amenities: amenities || [],
    location: {
      address: location.address,
      lat: location.lat,
      lng: location.lng,
    },
    isActive: isActive !== undefined ? isActive : true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  try {
    const db = getDB()
    const result = await db.collection('courts').insertOne(newCourt)
    res.status(201).json({ message: 'Court added', courtId: result.insertedId })
  } catch (error) {
    res.status(500).json({ message: 'Failed to add court', error })
  }
})

// ✅ Update Court (Admin only)
router.put('/:id',authMiddleware,adminMiddleware, async (req, res) => {
  const { id } = req.params
  const {
    name,
    type,
    image,
    description,
    pricePerSession,
    availableSlots,
    amenities,
    location,
    isActive,
  } = req.body

  try {
    const db = getDB()
    const updateResult = await db.collection('courts').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name,
          type,
          image,
          description,
          pricePerSession,
          availableSlots,
          amenities: amenities || [],
          location: location
            ? {
                address: location.address,
                lat: location.lat,
                lng: location.lng,
              }
            : undefined,
          isActive,
          updatedAt: new Date(),
        },
      }
    )

    if (updateResult.matchedCount === 0) {
      return res.status(404).json({ message: 'Court not found' })
    }

    res.json({ message: 'Court updated' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to update court', error })
  }
})

// ✅ Delete Court (Admin only)
router.delete('/:id',authMiddleware,adminMiddleware, async (req, res) => {
  const { id } = req.params

  try {
    const db = getDB()
    const deleteResult = await db
      .collection('courts')
      .deleteOne({ _id: new ObjectId(id) })

    if (deleteResult.deletedCount === 0) {
      return res.status(404).json({ message: 'Court not found' })
    }

    res.json({ message: 'Court deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete court', error })
  }
})

module.exports = router
