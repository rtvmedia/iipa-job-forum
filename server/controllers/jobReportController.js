const { JobReport, Job, User } = require('../models');

const REASON_LABELS = {
  payment_request:    'Asked for payment',
  fake_company:       'Company looks fake',
  misleading_listing: 'Misleading listing',
  discrimination:     'Discriminatory requirement',
  other:              'Other',
};

const createReport = async (req, res) => {
  try {
    const { jobId, reason, details } = req.body;
    if (!reason || !REASON_LABELS[reason])
      return res.status(400).json({ message: 'Please choose a valid reason.' });

    if (jobId) {
      const job = await Job.findByPk(jobId);
      if (!job) return res.status(404).json({ message: 'Job not found' });
    }

    await JobReport.create({ jobId: jobId || null, reporterId: req.user.id, reason, details });
    res.status(201).json({ message: 'Thank you — our team will review this report.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getJobReports = async (req, res) => {
  try {
    const reports = await JobReport.findAll({
      include: [
        { model: Job, as: 'job', attributes: ['id', 'title', 'company', 'isActive'] },
        { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateJobReportStatus = async (req, res) => {
  try {
    const report = await JobReport.findByPk(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    const { status, adminNote } = req.body;
    if (status && !['pending', 'reviewed', 'dismissed'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });
    await report.update({ status, adminNote });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createReport, getJobReports, updateJobReportStatus, REASON_LABELS };
