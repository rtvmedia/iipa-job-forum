const jwt = require('jsonwebtoken');

// httpOnly keeps the token out of reach of any injected/XSS'd JS; secure requires HTTPS in
// production (dev runs over plain http://localhost, so this is conditional); sameSite:'lax'
// is enough since the client and API are always same-site here, and is friendlier than
// 'strict' for a link opened in a new tab right after signing in.
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // matches the JWT's own 7d expiresIn
};

const setAuthCookie = (res, token) => res.cookie('token', token, COOKIE_OPTS);
const clearAuthCookie = (res) => res.clearCookie('token', { ...COOKIE_OPTS, maxAge: undefined });

// Lets a user skip the OTP step on a browser they've chosen to trust, without weakening 2FA
// itself: the cookie only ever substitutes for the OTP after the password has already been
// checked, and it's invalidated the moment 2FA is turned off.
const TRUST_COOKIE_OPTS = { ...COOKIE_OPTS, maxAge: 30 * 24 * 60 * 60 * 1000 };
const setTrustedDeviceCookie = (res, userId) => {
  const trustToken = jwt.sign({ id: userId, trust2fa: true }, process.env.JWT_SECRET, { expiresIn: '30d' });
  res.cookie('trusted2fa', trustToken, TRUST_COOKIE_OPTS);
};
const clearTrustedDeviceCookie = (res) => res.clearCookie('trusted2fa', { ...TRUST_COOKIE_OPTS, maxAge: undefined });
const isDeviceTrusted = (req, userId) => {
  const trustToken = req.cookies?.trusted2fa;
  if (!trustToken) return false;
  try {
    const payload = jwt.verify(trustToken, process.env.JWT_SECRET);
    return !!payload.trust2fa && payload.id === userId;
  } catch {
    return false;
  }
};

module.exports = {
  COOKIE_OPTS, setAuthCookie, clearAuthCookie,
  setTrustedDeviceCookie, clearTrustedDeviceCookie, isDeviceTrusted,
};
