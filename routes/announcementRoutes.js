const express = require('express')
const { ObjectId } = require('mongodb')
const { getDB } = require('../db')
const isAdmin = require('../middlewares/isAdmin')
const authMiddleware = require('../middlewares/authMiddleware')

const router = express.Router()

// ✅ Get All Announcements
router.get('/', async (req, res) => {
  try {
    const db = getDB()
    const announcements = await db
      .collection('announcements')
      .find()
      .sort({ createdAt: -1 }) // latest first
      .toArray()

    res.json(announcements)
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to fetch announcements', error: err })
  }
})

// ✅ Add New Announcement
router.post('/', authMiddleware, isAdmin, async (req, res) => {
  const { title, message } = req.body

  if (!title || !message) {
    return res.status(400).json({ message: 'Title and message are required' })
  }

  const newAnnouncement = {
    title,
    message,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  try {
    const db = getDB()
    const result = await db
      .collection('announcements')
      .insertOne(newAnnouncement)
    res
      .status(201)
      .json({ message: 'Announcement created', id: result.insertedId })
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to create announcement', error: err })
  }
})

// ✅ Update Announcement
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const { title, message } = req.body

  if (!title || !message) {
    return res.status(400).json({ message: 'Title and message are required' })
  }

  try {
    const db = getDB()
    const result = await db.collection('announcements').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          title,
          message,
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Announcement not found' })
    }

    res.json({ message: 'Announcement updated successfully' })
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to update announcement', error: err })
  }
})

// ✅ Delete Announcement
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const db = getDB()
    const result = await db
      .collection('announcements')
      .deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Announcement not found' })
    }

    res.json({ message: 'Announcement deleted successfully' })
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to delete announcement', error: err })
  }
})

module.exports = router
