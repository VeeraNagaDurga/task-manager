const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT and attach user to req
exports.protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized' });
  }
  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // In production this should be fatal; in development provide clear message
    if (process.env.NODE_ENV === 'production') {
      console.error('JWT_SECRET is not set in production');
      return res.status(500).json({ message: 'Server configuration error' });
    }
  }
  try {
    const decoded = jwt.verify(token, secret || 'devsecret');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'Not authorized' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid' });
  }
};
