const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect middleware: verifies JWT token and attaches authenticated user to req.user
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token. Please log in again.' });
  }
}

// Helper to verify a resource belongs to the logged-in user (Authorization check)
function ensureOwner(resourceUserId, currentUserId, res) {
  if (resourceUserId.toString() !== currentUserId.toString()) {
    res.status(403).json({ message: 'Forbidden: You can only access your own records.' });
    return false;
  }
  return true;
}

module.exports = { protect, ensureOwner };
