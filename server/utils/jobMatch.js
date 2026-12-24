// Compares a seeker's comma-separated skills against a job's free-text fields.
// Deliberately simple substring matching (not tokenized/stemmed) — skills are short
// phrases like "Project Management" or "SAP", and most resumes/job posts use consistent
// casing for tool/certification names, so this catches the common case without the
// false positives a looser token-overlap approach would introduce.
const computeMatchScore = (skillsCsv, job) => {
  const skills = (skillsCsv || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (!skills.length) return null;

  const haystack = [job.title, job.category, job.description, job.requirements]
    .filter(Boolean)
    .join(' \n ')
    .toLowerCase();

  const matched = [];
  const missing = [];
  for (const skill of skills) {
    if (haystack.includes(skill.toLowerCase())) matched.push(skill);
    else missing.push(skill);
  }

  const percent = Math.round((matched.length / skills.length) * 100);
  return { percent, matched, missing, totalSkills: skills.length };
};

module.exports = { computeMatchScore };
