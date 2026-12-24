const { CompanyFollow, Job } = require('../models');
const { Op } = require('sequelize');

const toggleFollow = async (req, res) => {
  try {
    const company = req.body.company?.trim();
    if (!company) return res.status(400).json({ message: 'Company name is required.' });

    const existing = await CompanyFollow.findOne({ where: { userId: req.user.id, company } });
    if (existing) {
      await existing.destroy();
      return res.json({ following: false });
    }
    await CompanyFollow.create({ userId: req.user.id, company });
    res.json({ following: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyFollows = async (req, res) => {
  try {
    const follows = await CompanyFollow.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
    const companies = follows.map(f => f.company);
    const openJobCounts = companies.length
      ? await Job.findAll({
          where: { company: { [Op.in]: companies }, isActive: true, approvalStatus: 'approved' },
          attributes: ['company'],
          raw: true,
        })
      : [];
    const countByCompany = openJobCounts.reduce((acc, j) => { acc[j.company] = (acc[j.company] || 0) + 1; return acc; }, {});
    res.json(follows.map(f => ({ id: f.id, company: f.company, openJobs: countByCompany[f.company] || 0 })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFollowStatus = async (req, res) => {
  try {
    const company = req.query.company?.trim();
    if (!company) return res.status(400).json({ message: 'Company name is required.' });
    const existing = await CompanyFollow.findOne({ where: { userId: req.user.id, company } });
    res.json({ following: !!existing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { toggleFollow, getMyFollows, getFollowStatus };
