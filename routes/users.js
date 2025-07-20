const express = require('express')
const router = express.Router()
const { getDB } = require('../db')
const authMiddleware = require('../middlewares/authMiddleware')
const isAdmin = require('../middlewares/isAdmin')

// 🔹 POST /api/users - Create new user
router.post('/', async (req, res) => {
  const { email, role, name, image, created_at, last_log_in } = req.body

  if (!email || !role || !name || !image || !created_at || !last_log_in) {
    return res.status(400).json({ message: 'Missing fields in request body' })
  }

  const newUser = {
    email,
    role,
    name,
    image,
    created_at: new Date(created_at),
    last_log_in: new Date(last_log_in),
  }

  try {
    const db = getDB()
    const existingUser = await db.collection('users').findOne({ email })

    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' })
    }

    const result = await db.collection('users').insertOne(newUser)
    res.status(201).json({
      message: 'User created successfully',
      userId: result.insertedId,
    })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to create user', error: error.message })
  }
})
router.get('/:email', async (req, res) => {
  const email = req.params.email

  try {
    const db = getDB()
    const user = await db.collection('users').findOne({ email })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to fetch user', error: error.message })
  }
})

// 🔹 GET /api/users - Only for Admins
router.get('/', async (req, res) => {
  try {
    const db = getDB()
    const users = await db.collection('users').find().toArray()
    res.json(users)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to fetch users', error: error.message })
  }
})

// 🔹 GET /api/users/role/:email - Get role for a specific user
router.get('/role/:email', async (req, res) => {
  const email = req.params.email

  try {
    const db = getDB()
    const user = await db.collection('users').findOne({ email })

    if (!user) {
      return res.status(404).json({ role: 'guest' })
    }

    res.json({ role: user.role })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to get role', error: error.message })
  }
})

// 🔹 PATCH /api/users/:email - Update role
router.patch('/:email', authMiddleware, isAdmin, async (req, res) => {
  const email = req.params.email
  const { role } = req.body

  if (!role) {
    return res.status(400).json({ message: 'Role is required' })
  }

  try {
    const db = getDB()
    const result = await db
      .collection('users')
      .updateOne({ email }, { $set: { role } })

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({ message: 'Role updated successfully' })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to update role', error: error.message })
  }
})

// 🔹 DELETE /api/users/:email - Delete a user
router.delete('/:email', authMiddleware, isAdmin, async (req, res) => {
  const email = req.params.email

  try {
    const db = getDB()
    const result = await db.collection('users').deleteOne({ email })

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to delete user', error: error.message })
  }
})

module.exports = router
