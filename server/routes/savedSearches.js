const router = require('express').Router();
const { createSavedSearch, getMySavedSearches, deleteSavedSearch } = require('../controllers/savedSearchController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/',     createSavedSearch);
router.get('/mine',  getMySavedSearches);
router.delete('/:id', deleteSavedSearch);

module.exports = router;
