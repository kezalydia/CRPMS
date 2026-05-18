const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  if (req.session?.user) {
    req.user = req.session.user;
    return next();
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'change-this-secret');
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}

module.exports = requireAuth;
