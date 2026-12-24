const { SavedSearch } = require('../models');

const FIELDS = ['search', 'category', 'type', 'location', 'workAuthStatus'];

const createSavedSearch = async (req, res) => {
  try {
    const data = { userId: req.user.id };
    for (const f of FIELDS) data[f] = req.body[f] || null;
    if (FIELDS.every(f => !data[f]))
      return res.status(400).json({ message: 'Add at least one filter before saving this search.' });

    const savedSearch = await SavedSearch.create(data);
    res.status(201).json(savedSearch);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMySavedSearches = async (req, res) => {
  try {
    const searches = await SavedSearch.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
    res.json(searches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteSavedSearch = async (req, res) => {
  try {
    const savedSearch = await SavedSearch.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!savedSearch) return res.status(404).json({ message: 'Saved search not found' });
    await savedSearch.destroy();
    res.json({ message: 'Saved search removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createSavedSearch, getMySavedSearches, deleteSavedSearch, FIELDS };
