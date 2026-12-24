const router = require('express').Router();
const { setupTwoFactor, confirmTwoFactor, disableTwoFactor, getTwoFactorStatus } = require('../controllers/twoFactorController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/status',   getTwoFactorStatus);
router.post('/setup',   setupTwoFactor);
router.post('/confirm', confirmTwoFactor);
router.post('/disable', disableTwoFactor);

module.exports = router;
