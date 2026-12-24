const router = require('express').Router();
const { toggleFollow, getMyFollows, getFollowStatus } = require('../controllers/companyFollowController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/toggle', toggleFollow);
router.get('/mine',    getMyFollows);
router.get('/status',  getFollowStatus);

module.exports = router;
