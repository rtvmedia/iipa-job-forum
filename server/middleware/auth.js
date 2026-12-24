const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' });

  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const requireRole = (role) => (req, res, next) => {
  const allowed = Array.isArray(role) ? role : [role];
  if (!allowed.includes(req.user?.role))
    return res.status(403).json({ message: 'Access denied' });
  next();
};

// For public endpoints that add extra detail when a request happens to be authenticated
// (e.g. a seeker's job-match score) — never rejects, just leaves req.user unset.
const optionalAuthenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    // Invalid/expired token on a public route — ignore and proceed unauthenticated.
  }
  next();
};

module.exports = { authenticate, requireRole, optionalAuthenticate };
