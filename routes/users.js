const express = require('express');
const router = express.Router();
const { getDB } = require('../db');


// 🔹 POST /api/users - create a new user
router.post('/', async (req, res) => {
  const { email, role, name, image, created_at, last_log_in } = req.body;

  if (!email || !role || !name || !image || !created_at || !last_log_in) {
    return res.status(400).json({ message: 'Missing fields in request body' });
  }

  const newUser = {
    email,
    role,
    name,
    image,
    created_at: new Date(created_at),
    last_log_in: new Date(last_log_in),
  };

  try {
    const db = getDB();

    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const result = await db.collection('users').insertOne(newUser);
    res.status(201).json({
      message: 'User created successfully',
      userId: result.insertedId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
});

// 🔹 GET /api/users - only for admins
const authMiddleware = require('../middlewares/authMiddleware');
const isAdmin = require('../middlewares/isAdmin');

router.get('/', authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB();
    const users = await db.collection('users').find().toArray();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

module.exports = router;
