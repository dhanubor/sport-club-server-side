// routes/announcements.js
const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

router.get('/', async (req, res) => {
  const db = getDB();
  const announcements = await db.collection('announcements').find().sort({ date: -1 }).toArray();
  res.send(announcements);
});

module.exports = router;
