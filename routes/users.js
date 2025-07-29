const express = require('express')
const router = express.Router()
const { getDB } = require('../db')
const authMiddleware = require('../middlewares/authMiddleware')
const isAdmin = require('../middlewares/isAdmin')
const { ObjectId } = require('mongodb')
router.get('/count-by-role', authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB()

    const userCount = await db
      .collection('users')
      .countDocuments({ role: 'user' })
    const memberCount = await db
      .collection('users')
      .countDocuments({ role: 'member' })
    const adminCount = await db
      .collection('users')
      .countDocuments({ role: 'admin' })

    res.json({
      user: userCount,
      member: memberCount,
      admin: adminCount,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to count users by role',
      error: error.message,
    })
  }
})

// 🔹 POST /api/users - Create new user
router.post('/', async (req, res) => {
  const { email, role, name, image, created_at, last_log_in } = req.body

  if (!email || !role) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const newUser = {
    email,
    role,
    name,
    image,
    created_at: created_at ? new Date(created_at) : new Date(),
    last_log_in: last_log_in ? new Date(last_log_in) : new Date(),
  }

  try {
    const db = getDB()
    const existingUser = await db.collection('users').findOne({ email })

    if (existingUser) {
      return res.json({ message: 'User already exists' })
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
// ✅ GET /api/users or GET /api/users?role=member
router.get('/', authMiddleware, isAdmin, async (req, res) => {
  const { role } = req.query

  try {
    const db = getDB()
    console.log('✅ Connected to database user cff')
    const filter = role ? { role } : {} // যদি role থাকে, সেটাই ফিল্টার করো

    const users = await db.collection('users').find(filter).toArray()

    res.json(users)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Failed to fetch users', error: error.message })
  }
})
router.get('/count-by-role', authMiddleware, async (req, res) => {
  const db = getDB()
  console.log('✅ Connected to database user cff')
  try {
    res.send('This route is temporarily disabled for testing')
    // const userCount = await db
    //   .collection('users')
    //   .countDocuments({ role: 'user' })
    // const memberCount = await db
    //   .collection('users')
    //   .countDocuments({ role: 'member' })
    // const adminCount = await db
    //   .collection('users')
    //   .countDocuments({ role: 'admin' })

    // res.json({
    //   user: userCount,
    //   member: memberCount,
    //   admin: adminCount,
    // })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to count users by role',
      error: error.message,
    })
  }
})

// 🔹 GET /api/users/role/:email - Get role for a specific user
router.get('/role/:email', authMiddleware, async (req, res) => {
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

    const updateData = { role }
    if (role === 'member') {
      updateData.joinedDate = new Date() // মেম্বার হলে তারিখ সেট করে দাও
    }

    const result = await db
      .collection('users')
      .updateOne({ email }, { $set: updateData })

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
// routes/users.js

// 🔹 DELETE /api/users/:id - Delete user by ID

// 🔹 Demote Member → User (instead of hard delete)
router.delete('/:id', async (req, res) => {
  const id = req.params.id

  try {
    const db = getDB()

    // Step 1: Check if user exists
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Step 2: Instead of deleting, update the role to "user"
    const result = await db
      .collection('users')
      .updateOne({ _id: new ObjectId(id) }, { $set: { role: 'user' } })

    res.json({ message: 'Member demoted to user successfully' })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to demote member',
      error: error.message,
    })
  }
})

// সুনির্দিষ্টভাবে আইডির জন্য
router.get('/:id', authMiddleware, async (req, res) => {
  const id = req.params.id

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid user ID format' })
  }

  try {
    const db = getDB()
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) })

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
// 🔹 GET /api/users/counts - Total users & members
// ✅ TEMPORARY: Make this route public for testing
// 🔹 GET /api/users/counts - Count total users and members
// ✅ TEMPORARY: Make this route public for testing
router.get('/counts', async (req, res) => {
  try {
    const db = getDB()

    const totalUsers = await db.collection('users').countDocuments()
    const totalMembers = await db
      .collection('users')
      .countDocuments({ role: 'member' })

    res.json({
      totalUsers,
      totalMembers,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch counts',
      error: error.message,
    })
  }
})

module.exports = router
