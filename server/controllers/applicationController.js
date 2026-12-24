const { Application, Job, User } = require('../models');
const { isMailConfigured, sendMail, escapeHtml } = require('../utils/mailer');

const STATUS_EMAIL = {
  shortlisted: {
    subject: (job) => `Your CV has been shortlisted — ${job.title} at ${job.company}`,
    text: (name, job) => `Hello ${name},\n\nGood news — your application for ${job.title} at ${job.company} has been shortlisted. The employer will be in touch about next steps.\n\nYou can track this application any time from your IIPA Jobs dashboard.\n\nIIPA Jobs`,
    html: (name, job) => `<p>Hello ${escapeHtml(name)},</p><p>Good news — your application for <strong>${escapeHtml(job.title)}</strong> at <strong>${escapeHtml(job.company)}</strong> has been <strong>shortlisted</strong>. The employer will be in touch about next steps.</p><p>You can track this application any time from your IIPA Jobs dashboard.</p>`,
  },
  interview: {
    subject: (job) => `Interview stage — ${job.title} at ${job.company}`,
    text: (name, job) => `Hello ${name},\n\nYour application for ${job.title} at ${job.company} has moved to the interview stage. The employer will contact you with details.\n\nGood luck! Once your interview is done, come back and log a quick note on your dashboard so our community question bank can help the next job hunter.\n\nIIPA Jobs`,
    html: (name, job) => `<p>Hello ${escapeHtml(name)},</p><p>Your application for <strong>${escapeHtml(job.title)}</strong> at <strong>${escapeHtml(job.company)}</strong> has moved to the <strong>interview</strong> stage. The employer will contact you with details.</p><p>Good luck! Once your interview is done, come back and log a quick note on your dashboard so our community question bank can help the next job hunter.</p>`,
  },
  hired: {
    subject: (job) => `Congratulations — ${job.title} at ${job.company}`,
    text: (name, job) => `Hello ${name},\n\nCongratulations — you have been selected for ${job.title} at ${job.company}!\n\nBefore you accept, please review the employer, the written offer and the full package carefully.\n\nIIPA Jobs`,
    html: (name, job) => `<p>Hello ${escapeHtml(name)},</p><p>Congratulations — you have been selected for <strong>${escapeHtml(job.title)}</strong> at <strong>${escapeHtml(job.company)}</strong>!</p><p>Before you accept, please review the employer, the written offer and the full package carefully.</p>`,
  },
  rejected: {
    subject: (job) => `Update on your application — ${job.title} at ${job.company}`,
    text: (name, job) => `Hello ${name},\n\nThank you for applying for ${job.title} at ${job.company}. The employer has decided not to move forward with your application this time.\n\nMost applications don't lead to an offer — this isn't a verdict on your worth. Keep going, and check your dashboard for other roles that match your profile.\n\nIIPA Jobs`,
    html: (name, job) => `<p>Hello ${escapeHtml(name)},</p><p>Thank you for applying for <strong>${escapeHtml(job.title)}</strong> at <strong>${escapeHtml(job.company)}</strong>. The employer has decided not to move forward with your application this time.</p><p>Most applications don't lead to an offer — this isn't a verdict on your worth. Keep going, and check your dashboard for other roles that match your profile.</p>`,
  },
};

const notifyStatusChange = async (app, job) => {
  const template = STATUS_EMAIL[app.status];
  if (!template || !isMailConfigured()) return;
  const seeker = await User.findByPk(app.seekerId, { attributes: ['fullName', 'email'] });
  if (!seeker?.email) return;
  try {
    await sendMail({
      to: seeker.email,
      subject: template.subject(job),
      text: template.text(seeker.fullName, job),
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222"><h2 style="color:#1a237e;margin-bottom:4px">IIPA Jobs</h2>${template.html(seeker.fullName, job)}<hr style="border:none;border-top:1px solid #eee"><p style="font-size:12px;color:#888">IIPA Jobs</p></div>`,
    });
  } catch (err) {
    console.error('Status-change email failed:', err.message);
  }
};

// Best-effort — a mail failure should never block the application from being submitted.
const notifyRecruiterNewApplication = async (application, job) => {
  if (!isMailConfigured()) return;
  try {
    const [recruiter, seeker] = await Promise.all([
      User.findByPk(job.recruiterId, { attributes: ['fullName', 'email'] }),
      User.findByPk(application.seekerId, { attributes: ['fullName', 'headline'] }),
    ]);
    if (!recruiter?.email || !seeker) return;
    const dashboardUrl = `${process.env.APP_URL || 'https://iipajobs.co.in'}/recruiter/dashboard`;
    await sendMail({
      to: recruiter.email,
      subject: `New application — ${job.title}`,
      text: `Hello ${recruiter.fullName},\n\n${seeker.fullName}${seeker.headline ? ` (${seeker.headline})` : ''} just applied to your job posting "${job.title}".\n\nReview the application from your IIPA Jobs dashboard: ${dashboardUrl}\n\nIIPA Jobs`,
      html: `<p>Hello ${escapeHtml(recruiter.fullName)},</p><p><strong>${escapeHtml(seeker.fullName)}</strong>${seeker.headline ? ` (${escapeHtml(seeker.headline)})` : ''} just applied to your job posting <strong>"${escapeHtml(job.title)}"</strong>.</p><p><a href="${dashboardUrl}">Review the application on your IIPA Jobs dashboard</a></p>`,
    });
  } catch (err) {
    console.error('New-application email failed:', err.message);
  }
};

const applyToJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await Job.findByPk(jobId);
    if (!job || !job.isActive) return res.status(410).json({ message: 'This job posting is no longer accepting applications.' });

    const exists = await Application.findOne({ where: { jobId, seekerId: req.user.id } });
    if (exists) return res.status(409).json({ message: 'Already applied to this job' });

    const application = await Application.create({
      jobId, seekerId: req.user.id, coverLetter, status: 'applied',
    });
    notifyRecruiterNewApplication(application, job).catch(() => {});
    res.status(201).json(application);
  } catch (err) {
    // Two near-simultaneous submits can both pass the findOne check above before either
    // create() lands — the unique index on (jobId, seekerId) catches that race here.
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Already applied to this job' });
    }
    res.status(500).json({ message: err.message });
  }
};

// A hard safety cap — naturally bounded in practice (one person's own applications, or
// one job's applicant list), but still worth guarding against an unbounded query.
const MAX_APPLICATIONS_RESULT = 1000;

const getSeekerApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { seekerId: req.user.id },
      include: [{ model: Job, as: 'job', attributes: ['title', 'company', 'location', 'type'] }],
      order: [['createdAt', 'DESC']],
      limit: MAX_APPLICATIONS_RESULT,
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findOne({ where: { id: req.params.jobId, recruiterId: req.user.id } });
    if (!job) return res.status(403).json({ message: 'Access denied' });

    const applications = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [{ model: User, as: 'seeker', attributes: ['fullName', 'email', 'phone', 'headline', 'location', 'resumeUrl', 'currentJobTitle', 'yearsOfExperience', 'skills'] }],
      order: [['createdAt', 'DESC']],
      limit: MAX_APPLICATIONS_RESULT,
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const app = await Application.findByPk(req.params.id, {
      include: [{ model: Job, as: 'job' }],
    });
    if (!app || app.job.recruiterId !== req.user.id)
      return res.status(403).json({ message: 'Access denied' });

    const statusChanged = status && status !== app.status;
    await app.update({ status, notes });
    if (statusChanged) notifyStatusChange(app, app.job).catch(() => {});
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { applyToJob, getSeekerApplications, getJobApplicants, updateApplicationStatus };
