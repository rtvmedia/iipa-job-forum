const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

// A broad, cross-industry set of skill/tool keywords to scan a resume for — spans the
// same fields as constants/categories.js on the client, so extraction isn't tech-only.
const SKILL_KEYWORDS = [
  // IT / Digital
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Swift', 'Kotlin',
  'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', '.NET', 'Laravel',
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
  'Git', 'CI/CD', 'DevOps', 'Machine Learning', 'AI', 'Cybersecurity', 'Linux', 'REST API',
  // Project / Business
  'Project Management', 'PMP', 'PRINCE2', 'Agile', 'Scrum', 'Six Sigma', 'Risk Management',
  'Stakeholder Management', 'Budgeting', 'Procurement', 'Contract Management',
  // Finance
  'Accounting', 'CA', 'CPA', 'ACCA', 'CFA', 'Auditing', 'Taxation', 'Financial Modeling',
  'SAP', 'Oracle', 'QuickBooks', 'Tally', 'Excel', 'Financial Analysis',
  // Engineering / Construction / MEP
  'AutoCAD', 'Revit', 'Primavera', 'HVAC', 'BMS', 'CCTV', 'Electrical Design', 'Civil Engineering',
  'Structural Engineering', 'NEBOSH', 'IOSH', 'OSHA', 'Site Supervision', 'Quality Control', 'QA/QC',
  // Healthcare
  'Nursing', 'Patient Care', 'Clinical', 'Pharmacy', 'Radiology', 'Phlebotomy',
  // Supply chain / Logistics
  'Logistics', 'Supply Chain', 'Warehouse Management', 'WMS', 'ERP', 'Fleet Management', 'Inventory Management',
  // Sales / Retail / Hospitality
  'Sales', 'Business Development', 'Customer Service', 'Retail Management', 'Negotiation', 'CRM',
  'Hospitality Management', 'Food Safety', 'Guest Relations',
  // HR / Admin
  'HR', 'Recruitment', 'Payroll', 'HRIS', 'Employee Relations', 'Talent Acquisition',
  // Soft skills
  'Leadership', 'Communication', 'Team Management', 'Problem Solving', 'Time Management',
];

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /\b(\+?\d[\d\s().-]{7,14}?\d)\b/;
const YEARS_EXP_RE = /(\d{1,2})\+?\s*(?:years?|yrs?)\b[^.\n]{0,25}\b(?:experience|exp)\b/i;

async function extractText(filePath, mimetype) {
  const buffer = fs.readFileSync(filePath);
  if (mimetype === 'application/pdf') {
    const { text } = await pdfParse(buffer);
    return text || '';
  }
  if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const { value } = await mammoth.extractRawText({ buffer });
    return value || '';
  }
  // Legacy .doc (application/msword) binary format isn't supported by mammoth —
  // return empty rather than failing the whole upload.
  return '';
}

function parseResumeFields(text) {
  if (!text || !text.trim()) return null;

  const emailMatch = text.match(EMAIL_RE);
  const phoneMatch = text.match(PHONE_RE);
  const yearsMatch = text.match(YEARS_EXP_RE);

  const lowerText = text.toLowerCase();
  const skills = SKILL_KEYWORDS.filter(skill => lowerText.includes(skill.toLowerCase()));

  return {
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0].trim() : null,
    yearsOfExperience: yearsMatch ? yearsMatch[1] : null,
    skills,
  };
}

module.exports = { extractText, parseResumeFields, SKILL_KEYWORDS };
