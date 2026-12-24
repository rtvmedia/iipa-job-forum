const jwt = require('jsonwebtoken');

// The session token lives in an httpOnly cookie (see controllers/authController.js); the
// Authorization header is kept as a fallback for any non-browser client that can't hold cookies.
const extractToken = (req) => {
  if (req.cookies?.token) return req.cookies.token;
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
};

const authenticate = (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ message: 'No token provided' });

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
  const token = extractToken(req);
  if (!token) return next();
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // Invalid/expired token on a public route — ignore and proceed unauthenticated.
  }
  next();
};

module.exports = { authenticate, requireRole, optionalAuthenticate };
