const { getDB } = require('../db');

const isAdmin = async (req, res, next) => {
  const uid = req.user?.uid;

  if (!uid) {
    return res.status(401).json({ message: 'Unauthorized: Missing UID' });
  }

  try {
    const db = getDB();
    const user = await db.collection('users').findOne({ email: req.user.email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admins only' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Admin check failed', error: error.message });
  }
};

module.exports = isAdmin;
