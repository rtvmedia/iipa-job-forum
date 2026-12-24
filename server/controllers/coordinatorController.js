const { Job, Application, User } = require('../models');
const { containsPayToApplyLanguage } = require('./jobController');

const submitJob = async (req, res) => {
  try {
    const { title, company, location, type, category, description, requirements, salaryMin, salaryMax, deadline } = req.body;
    if (!title?.trim() || !company?.trim() || !description)
      return res.status(400).json({ message: 'Title, company, and description are required' });
    if (containsPayToApplyLanguage(title, company, description, requirements))
      return res.status(400).json({ message: 'This posting appears to ask candidates for payment. IIPA Jobs never charges candidates — please remove any fee, deposit or payment language and resubmit.' });

    const job = await Job.create({
      recruiterId: req.user.id,
      coordinatorId: req.user.id,
      title, company, location, type: type || 'full-time', category,
      description, requirements, salaryMin, salaryMax, deadline,
      approvalStatus: 'pending',
      isActive: false,
    });
    res.status(201).json(job);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMySubmissions = async (req, res) => {
  try {
    const jobs = await Job.findAll({ where: { coordinatorId: req.user.id }, order: [['createdAt', 'DESC']] });
    res.json(jobs);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { submitJob, getMySubmissions };
