const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.admin === true) {
    // Custom claim "admin" থাকা চাই
    next();
  } else {
    res.status(403).json({ message: 'Forbidden: Admins only' });
  }
};

module.exports = adminMiddleware;
