const router = require('express').Router();
const { register, login, logout, verifyTwoFactorLogin, getProfile, updateProfile, uploadResume, verifyEmail, resendVerification } = require('../controllers/authController');
const rateLimit = require('../utils/rateLimit');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register', rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: 'Too many accounts created from this network. Please try again later.' }), register);
router.post('/login',    rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many login attempts. Please try again later.' }), login);
router.post('/logout', logout);
router.post('/2fa/login-verify', rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many attempts. Please try again later.' }), verifyTwoFactorLogin);
router.post('/verify-email', rateLimit({ windowMs: 15 * 60 * 1000, max: 30 }), verifyEmail);
router.post('/resend-verification', rateLimit({ windowMs: 60 * 60 * 1000, max: 10 }), resendVerification);
router.get('/profile',   authenticate, getProfile);
router.put('/profile',   authenticate, updateProfile);
router.post('/resume',   authenticate, upload.uploadResume.single('resume'), uploadResume);

module.exports = router;
