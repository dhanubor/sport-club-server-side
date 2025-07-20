const express = require('express');
const router = express.Router();
const { getDB } = require('../db');
const authMiddleware = require('../middlewares/authMiddleware');
const isAdmin = require('../middlewares/isAdmin');

// GET /api/admin/stats
router.get('/stats', authMiddleware, isAdmin, async (req, res) => {
  try {
    const db = getDB();

    const totalUsers = await db.collection('users').countDocuments();
    const totalMembers = await db.collection('users').countDocuments({ role: 'member' });
    const totalCourts = await db.collection('courts').countDocuments();

    const adminUser = await db.collection('users').findOne({ email: req.user.email });

    res.json({
      totalUsers,
      totalMembers,
      totalCourts,
      admin: {
        name: adminUser?.name || 'Unknown',
        email: adminUser?.email,
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
  }
});

module.exports = router;
