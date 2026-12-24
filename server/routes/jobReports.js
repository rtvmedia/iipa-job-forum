const router = require('express').Router();
const { createReport } = require('../controllers/jobReportController');
const { authenticate } = require('../middleware/auth');
const rateLimit = require('../utils/rateLimit');

router.post('/', authenticate, rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: 'You have submitted several reports recently. Please try again in a while.' }), createReport);

module.exports = router;
