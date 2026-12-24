const { Op } = require('sequelize');

// Auto-expiry: once a job's deadline passes, disable the post automatically — no manual
// step needed. Runs once at startup (catches anything missed while the server was down)
// and then on an hourly sweep.
const expireJobs = async (Job) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [count] = await Job.update(
      { isActive: false },
      { where: { isActive: true, deadline: { [Op.ne]: null, [Op.lt]: today } } },
    );
    if (count) console.log(`Auto-expired ${count} job(s) past their deadline.`);
  } catch (err) {
    console.error('Job auto-expiry check failed:', err.message);
  }
};

const startJobExpiryScheduler = (Job) => {
  expireJobs(Job);
  setInterval(() => expireJobs(Job), 60 * 60 * 1000).unref();
};

module.exports = { expireJobs, startJobExpiryScheduler };
