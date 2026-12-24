const { Job, User, Application, CompanyFollow, SavedSearch } = require('../models');
const { Op } = require('sequelize');
const { isMailConfigured, sendMail, escapeHtml } = require('../utils/mailer');
const { computeMatchScore } = require('../utils/jobMatch');

// When the request is from an authenticated seeker, fetch their skills once so a match
// score can be attached to job results — null for anyone else (recruiters, admins, guests).
const getSeekerSkills = async (req) => {
  if (req.user?.role !== 'seeker') return null;
  const seeker = await User.findByPk(req.user.id, { attributes: ['skills'] });
  return seeker?.skills || null;
};

// Tell anyone following a company when it posts a new job. Best-effort — a mail failure
// should never block the job from being created.
const notifyCompanyFollowers = async (job) => {
  if (!isMailConfigured()) return;
  try {
    const follows = await CompanyFollow.findAll({
      where: { company: job.company },
      include: [{ model: User, attributes: ['fullName', 'email'] }],
    });
    for (const follow of follows) {
      const user = follow.User;
      if (!user?.email) continue;
      await sendMail({
        to: user.email,
        subject: `New job at ${job.company}: ${job.title}`,
        text: `Hello ${user.fullName},\n\n${job.company}, a company you follow on IIPA Jobs, just posted a new job: ${job.title}.\n\nView it at ${process.env.APP_URL || 'https://iipajobs.co.in'}/jobs/${job.id}\n\nIIPA Jobs`,
        html: `<p>Hello ${escapeHtml(user.fullName)},</p><p><strong>${escapeHtml(job.company)}</strong>, a company you follow on IIPA Jobs, just posted a new job: <strong>${escapeHtml(job.title)}</strong>.</p><p><a href="${process.env.APP_URL || 'https://iipajobs.co.in'}/jobs/${job.id}">View the job</a></p>`,
      }).catch(() => {});
    }
  } catch {
    // Non-fatal — don't let a notification failure affect job creation.
  }
};

// A saved search matches a job when every filter the seeker set agrees with the job.
// An unset filter (null/empty) matches anything.
const savedSearchMatches = (s, job) => {
  if (s.search && !job.title?.toLowerCase().includes(s.search.toLowerCase())) return false;
  if (s.category && s.category !== job.category) return false;
  if (s.type && s.type !== job.type) return false;
  if (s.location && !job.location?.toLowerCase().includes(s.location.toLowerCase())) return false;
  if (s.workAuthStatus && s.workAuthStatus !== job.workAuthStatus) return false;
  return true;
};

// Email every seeker whose saved search matches this new job. Best-effort, same as
// notifyCompanyFollowers above.
const notifyMatchingSavedSearches = async (job) => {
  if (!isMailConfigured()) return;
  try {
    const searches = await SavedSearch.findAll({ include: [{ model: User, attributes: ['fullName', 'email'] }] });
    for (const s of searches) {
      if (!savedSearchMatches(s, job)) continue;
      const user = s.User;
      if (!user?.email) continue;
      await sendMail({
        to: user.email,
        subject: `New job matching your saved search: ${job.title}`,
        text: `Hello ${user.fullName},\n\nA new job matches one of your saved searches on IIPA Jobs: ${job.title} at ${job.company}.\n\nView it at ${process.env.APP_URL || 'https://iipajobs.co.in'}/jobs/${job.id}\n\nIIPA Jobs`,
        html: `<p>Hello ${escapeHtml(user.fullName)},</p><p>A new job matches one of your saved searches on IIPA Jobs: <strong>${escapeHtml(job.title)}</strong> at <strong>${escapeHtml(job.company)}</strong>.</p><p><a href="${process.env.APP_URL || 'https://iipajobs.co.in'}/jobs/${job.id}">View the job</a></p>`,
      }).catch(() => {});
    }
  } catch {
    // Non-fatal.
  }
};

// Anti-abuse: no anonymous postings, no pay-to-apply language, and a daily cap per
// recruiter account so one unverified account can't flood the board with bulk postings.
// True commercial-registration verification is a separate, not-yet-built feature — this
// only covers what's enforceable today.
const DAILY_POST_LIMIT = 5;
const PAY_TO_APPLY_PATTERNS = [
  /registration fee/i, /processing fee/i, /visa fee/i, /training fee/i,
  /deposit required/i, /pay (to|before) (apply|join|start|interview)/i,
  /refundable amount/i, /security deposit/i, /send money/i, /advance payment/i,
];

// A match preceded closely by a negation ("never", "no", "does not", "free of") is an honest
// no-fee disclosure, not a scam — don't flag those.
const NEGATION_BEFORE = /\b(never|no|not|without|free of|does not|doesn't|won't|will not)\s+(\w+\s+){0,3}$/i;

const containsPayToApplyLanguage = (...fields) =>
  PAY_TO_APPLY_PATTERNS.some(re => fields.some(f => {
    if (!f) return false;
    const m = re.exec(f);
    if (!m) return false;
    return !NEGATION_BEFORE.test(f.slice(0, m.index));
  }));

// Response rate: the share of applications a recruiter has moved past "applied" (shortlisted,
// interview, hired or rejected). Hidden below a minimum sample size so one or two applications
// can't produce a misleadingly perfect (or empty) badge.
const RESPONSE_RATE_MIN_SAMPLE = 5;

const getRecruiterResponseRate = async (recruiterId) => {
  const jobInclude = { model: Job, as: 'job', where: { recruiterId }, attributes: [] };
  const total = await Application.count({ include: [jobInclude] });
  if (total < RESPONSE_RATE_MIN_SAMPLE) return null;
  const responded = await Application.count({ include: [jobInclude], where: { status: { [Op.ne]: 'applied' } } });
  return Math.round((responded / total) * 100);
};

// Default page size for the plain job list; callers that need a larger working set for
// client-side grouping/scoring (location/company views, the seeker dashboard's match
// scoring) can ask for more, up to this hard cap — never truly unbounded.
const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 200;

const getAllJobs = async (req, res) => {
  try {
    const { search, category, type, location, workAuthStatus, nationalityOpen } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(req.query.limit, 10) || DEFAULT_PAGE_SIZE));
    const offset = (page - 1) * limit;

    const today = new Date().toISOString().slice(0, 10);
    // Auto-expiry: hide a job past its deadline immediately, even before the hourly sweep
    // (utils/expireJobs.js) has had a chance to flip isActive to false.
    const where = {
      isActive: true, approvalStatus: 'approved',
      [Op.or]: [{ deadline: null }, { deadline: { [Op.gte]: today } }],
    };
    if (search)   where.title       = { [Op.like]: `%${search}%` };
    if (category) where.category    = category;
    if (type)     where.type        = type;
    if (location) where.location    = { [Op.like]: `%${location}%` };
    if (workAuthStatus)  where.workAuthStatus  = workAuthStatus;
    if (nationalityOpen) where.nationalityOpen = nationalityOpen;

    const { rows, count } = await Job.findAndCountAll({
      where,
      include: [{ model: User, as: 'recruiter', attributes: ['fullName', 'location', 'companyVerified'] }],
      order: [['createdAt', 'DESC']],
      limit, offset,
      distinct: true, // the recruiter include is a to-one join, but findAndCountAll needs this to count correctly with any include
    });

    const seekerSkills = await getSeekerSkills(req);
    const jobs = seekerSkills
      ? rows.map(job => ({ ...job.toJSON(), matchScore: computeMatchScore(seekerSkills, job) }))
      : rows;
    res.json({ jobs, total: count, page, pageSize: limit, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [{ model: User, as: 'recruiter', attributes: ['fullName', 'location', 'companyVerified'] }],
    });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const responseRate = await getRecruiterResponseRate(job.recruiterId);
    const seekerSkills = await getSeekerSkills(req);
    const matchScore = seekerSkills ? computeMatchScore(seekerSkills, job) : null;
    res.json({ ...job.toJSON(), responseRate, matchScore });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createJob = async (req, res) => {
  try {
    const {
      title, company, location, type, category, description, requirements, salaryMin, salaryMax, deadline,
      currency, housingAllowance, transportAllowance, otherAllowance,
      workAuthStatus, nationalityOpen, requiredAccreditation, contractRegistered,
    } = req.body;

    // No anonymous postings: a real job title and company name are mandatory.
    if (!title?.trim() || !company?.trim())
      return res.status(400).json({ message: 'Job title and company name are required. IIPA Jobs does not accept anonymous job postings.' });

    // No pay-to-apply language, anywhere in the posting.
    if (containsPayToApplyLanguage(title, company, description, requirements))
      return res.status(400).json({ message: 'This posting appears to ask candidates for payment. IIPA Jobs never charges candidates, and employers may not either — please remove any fee, deposit or payment language and try again.' });

    // Daily posting cap per recruiter account, to slow bulk/spam posting from a single
    // account. Admins are already vetted and are exempt.
    if (req.user.role !== 'admin') {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const postedToday = await Job.count({ where: { recruiterId: req.user.id, createdAt: { [Op.gte]: since } } });
      if (postedToday >= DAILY_POST_LIMIT)
        return res.status(429).json({ message: `You've reached the limit of ${DAILY_POST_LIMIT} job posts per day for this account. Please try again tomorrow, or contact support if you need to post more.` });
    }

    const job = await Job.create({
      recruiterId: req.user.id,
      title: title.trim(), company: company.trim(), location, type, category,
      description, requirements, salaryMin, salaryMax, deadline,
      currency, housingAllowance, transportAllowance, otherAllowance,
      workAuthStatus, nationalityOpen, requiredAccreditation, contractRegistered,
    });
    notifyCompanyFollowers(job).catch(() => {});
    notifyMatchingSavedSearches(job).catch(() => {});
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// A recruiter may edit the content/terms of their own posting, but never its moderation
// state — approvalStatus, isActive and coordinatorId are admin/coordinator-only (set via
// the separate admin routes), and recruiterId must never move to another account.
const RECRUITER_EDITABLE_FIELDS = [
  'title', 'company', 'location', 'type', 'category', 'description', 'requirements',
  'salaryMin', 'salaryMax', 'deadline', 'currency', 'housingAllowance', 'transportAllowance',
  'otherAllowance', 'workAuthStatus', 'nationalityOpen', 'requiredAccreditation', 'contractRegistered',
];

const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({ where: { id: req.params.id, recruiterId: req.user.id } });
    if (!job) return res.status(404).json({ message: 'Job not found or not yours' });

    const { title, company, description, requirements } = req.body;
    if ((title !== undefined && !title?.trim()) || (company !== undefined && !company?.trim()))
      return res.status(400).json({ message: 'Job title and company name are required. IIPA Jobs does not accept anonymous job postings.' });
    if (containsPayToApplyLanguage(title, company, description, requirements))
      return res.status(400).json({ message: 'This posting appears to ask candidates for payment. IIPA Jobs never charges candidates, and employers may not either — please remove any fee, deposit or payment language and try again.' });

    const updates = {};
    for (const field of RECRUITER_EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    await job.update(updates);
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOne({ where: { id: req.params.id, recruiterId: req.user.id } });
    if (!job) return res.status(404).json({ message: 'Job not found or not yours' });
    await job.update({ isActive: false });
    res.json({ message: 'Job removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { recruiterId: req.user.id },
      include: [{ model: Application, as: 'applications' }],
      order: [['createdAt', 'DESC']],
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllJobs, getJobById, createJob, updateJob, deleteJob, getRecruiterJobs, containsPayToApplyLanguage, RECRUITER_EDITABLE_FIELDS };
