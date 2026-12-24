import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../../hooks/useSEO';
import { CATEGORIES } from '../../constants/categories';
import { useTranslation } from 'react-i18next';

const BLUE = '#0a66c2';

// One tailored callout per field, in the same order as constants/categories.js.
const FIELD_TIPS = {
  'Construction, Infrastructure & Large-Scale Projects': 'Lead with the scale of projects you\'ve worked on (budget, duration, team size) and any site-supervision or safety-compliance experience.',
  'Project Management & Project Controls': 'Highlight certifications (PMP, PRINCE2) and quantify outcomes — schedule/cost variance, risk items closed, stakeholders managed.',
  'MEP, ELV & Low-Current Systems': 'List specific systems you\'ve worked on (HVAC, fire protection, BMS, CCTV, access control) and the design software you use.',
  'Oil, Gas, Petrochemicals, Power & Utilities': 'Safety certifications (NEBOSH, IOSH) and plant/turnaround experience stand out — mention them early.',
  'Renewable Energy & Water': 'Highlight hands-on experience with specific technologies (solar PV, wind, desalination, water treatment) and any regulatory/permitting exposure.',
  'Facilities Management & Operations': 'Quantify the size of the portfolio you\'ve managed (sq. ft., number of sites) and any cost-savings or uptime results.',
  'Healthcare': 'Lead with your registration/license number and issuing body, plus clinical or operational scope (patient volume, specialty, setting).',
  'IT, Digital, AI & Cybersecurity': 'List specific languages, frameworks, and tools — not just "proficient in programming." Link a GitHub or portfolio if you have one.',
  'Finance, Banking, Accounting & Audit': 'Mention relevant qualifications (CA, CPA, ACCA, CFA) and the scale you\'ve worked at (portfolio size, audit scope, transaction value).',
  'Supply Chain, Logistics & Aviation': 'Quantify volumes you\'ve managed (shipments, fleet size, warehouse throughput) and any systems experience (SAP, WMS, ERP).',
  'Manufacturing & Industrial': 'Highlight process improvements, quality systems (ISO, Six Sigma) and any production-line or plant experience.',
  'Hospitality, Tourism, Food & Entertainment': 'Guest-facing roles benefit from specific service metrics (ratings, repeat bookings) and language skills.',
  'Retail, FMCG & Technical Sales': 'Lead with sales numbers — revenue, targets hit, accounts managed — rather than general responsibilities.',
  'Education & Training': 'Mention curriculum or age groups taught, any certifications (TEFL, teaching license) and measurable outcomes where possible.',
  'Skilled Trades & Technicians': 'List your trade license/certification and years of hands-on experience clearly near the top of your resume.',
  'Telecom & Network Infrastructure': 'List specific certifications (CCNA, CCNP) and the scale of networks/infrastructure you\'ve supported.',
  'Safety, Security & Environment': 'Safety certifications (NEBOSH, IOSH, OSHA) should be one of the first things a recruiter sees — don\'t bury them.',
  'HR & Administration': 'Highlight the size of the workforce you\'ve supported and any systems experience (HRIS, payroll platforms).',
};

export default function Guidance() {
  const { t } = useTranslation();
  const SECTIONS = [
    { id:'resume', label:t('guidance.sections.resume') },
    { id:'cover-letter', label:t('guidance.sections.coverLetter') },
    { id:'interview', label:t('guidance.sections.interview') },
    { id:'strategy', label:t('guidance.sections.strategy') },
    { id:'templates', label:t('guidance.sections.templates') },
    { id:'community', label:t('guidance.sections.community') },
  ];
  useSEO({
    path: '/guidance',
    title: 'Job Search Guidance',
    description: 'Resume, cover letter and interview guidance for job seekers on IIPA Jobs, with downloadable templates and field-specific tips.',
  });
  const [field, setField] = useState('');

  return (
    <div>
      <section style={{ background:'linear-gradient(135deg, #062b56 0%, #0a4a8c 100%)', padding:'48px 16px', textAlign:'center' }}>
        <h1 style={{ fontWeight:700, fontSize:'clamp(1.6rem,3vw,2.2rem)', color:'white', marginBottom:'8px' }}>{t('guidance.title')}</h1>
        <p style={{ color:'rgba(255,255,255,0.75)', maxWidth:'560px', margin:'0 auto', fontSize:'14px', lineHeight:1.6 }}>
          {t('guidance.subtitle')}
        </p>
      </section>

      <div style={{ maxWidth:'900px', margin:'0 auto', padding:'32px 16px' }}>
        {/* Field selector */}
        <div style={{ background:'#f7f9fc', border:'1px solid #e5eaf2', borderRadius:'8px', padding:'16px 18px', marginBottom:'28px' }}>
          <label style={{ display:'block', fontSize:'13px', fontWeight:600, color:'#333', marginBottom:'6px' }}>
            {t('guidance.pickField')}
          </label>
          <select value={field} onChange={e => setField(e.target.value)}
            style={{ width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'9px 12px', fontSize:'13.5px', outline:'none', boxSizing:'border-box', maxWidth:'420px' }}>
            <option value="">Select a field…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {field && FIELD_TIPS[field] && (
            <p style={{ marginTop:'12px', fontSize:'13.5px', color:'#0a4a8c', background:'#e8f1fb', borderRadius:'6px', padding:'10px 14px' }}>
              💡 {FIELD_TIPS[field]}
            </p>
          )}
        </div>

        {/* Section nav */}
        <nav style={{ display:'flex', flexWrap:'wrap', gap:'8px', marginBottom:'32px' }}>
          {SECTIONS.map(s => (
            <a key={s.id} href={`#${s.id}`}
              style={{ fontSize:'12.5px', fontWeight:600, color:BLUE, border:`1px solid ${BLUE}`, padding:'6px 14px', borderRadius:'14px' }}>
              {s.label}
            </a>
          ))}
        </nav>

        <section id="resume" style={{ marginBottom:'32px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Resume & CV</h2>
          <ul style={{ display:'flex', flexDirection:'column', gap:'10px', color:'#444', fontSize:'13.5px', lineHeight:1.7, paddingLeft:'20px' }}>
            <li>Keep it to 1-2 pages, plain formatting — no tables, text boxes or multi-column layouts. These confuse both recruiters and applicant tracking systems (ATS).</li>
            <li>Lead with a 2-3 line summary stating your title, years of experience and strongest skill area.</li>
            <li>Use measurable results in your experience bullets (%, amounts, time saved, team size) instead of just listing duties.</li>
            <li>Match the key skills section to the exact wording in the job description, where it genuinely applies to you.</li>
            <li>List any license, registration or accreditation your field requires clearly near the top — many recruiters check this first.</li>
          </ul>
        </section>

        <section id="cover-letter" style={{ marginBottom:'32px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Cover Letters</h2>
          <ul style={{ display:'flex', flexDirection:'column', gap:'10px', color:'#444', fontSize:'13.5px', lineHeight:1.7, paddingLeft:'20px' }}>
            <li>Keep it under one page — 3-4 short paragraphs is enough.</li>
            <li>Open with the specific role and where you saw it, not a generic greeting.</li>
            <li>Connect one or two of your strongest achievements directly to what the job description asks for.</li>
            <li>Avoid restating your resume — use the cover letter to explain motivation and fit instead.</li>
          </ul>
        </section>

        <section id="interview" style={{ marginBottom:'32px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Interview Preparation</h2>
          <ul style={{ display:'flex', flexDirection:'column', gap:'10px', color:'#444', fontSize:'13.5px', lineHeight:1.7, paddingLeft:'20px' }}>
            <li>Research the company — what they do, recent news, and why the role exists.</li>
            <li>Prepare 2-3 concrete stories (situation, action, result) that match the core requirements in the job posting.</li>
            <li>Prepare 2-3 questions to ask the interviewer — about the team, success criteria, or what a typical week looks like.</li>
            <li>For virtual interviews: test your camera/mic beforehand, and join from a quiet, well-lit space.</li>
            <li>After the interview, a brief thank-you email reiterating your interest is a good habit, not a requirement.</li>
          </ul>
          <div style={{ marginTop:'14px', background:'#f7f9fc', border:'1px solid #e5eaf2', borderRadius:'8px', padding:'14px 16px' }}>
            <p style={{ fontSize:'13px', color:'#333' }}>
              <strong>After your interview:</strong> once you apply through IIPA Jobs and a recruiter updates your application status, you'll
              get an email update automatically — including if you're shortlisted or if an interview is scheduled, so you don't need to chase for news.
            </p>
          </div>
        </section>

        <section id="strategy" style={{ marginBottom:'32px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Application Strategy</h2>
          <ul style={{ display:'flex', flexDirection:'column', gap:'10px', color:'#444', fontSize:'13.5px', lineHeight:1.7, paddingLeft:'20px' }}>
            <li>Build your seeker profile completely — a complete profile is easier for recruiters to shortlist quickly.</li>
            <li><Link to="/jobs" style={{ color:BLUE }}>Save searches and jobs</Link> you're interested in so you can track them from your dashboard.</li>
            <li>Quality over quantity — a handful of tailored applications usually outperforms many generic ones.</li>
            <li>Never pay any fee to apply, interview, or "process" your application — see our <Link to="/safety" style={{ color:BLUE }}>Safety page</Link> for more.</li>
          </ul>
        </section>

        <section id="templates" style={{ marginBottom:'32px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Templates & Downloads</h2>
          <p style={{ color:'#666', fontSize:'13px', marginBottom:'14px' }}>Plain-text templates you can copy into any document editor and fill in.</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'12px' }}>
            <a href="/templates/resume-template.txt" download
              style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'#fff', border:`1px solid ${BLUE}`, color:BLUE, fontWeight:600, fontSize:'13.5px', padding:'10px 18px', borderRadius:'8px' }}>
              ⬇ Resume / CV Template
            </a>
            <a href="/templates/cover-letter-template.txt" download
              style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'#fff', border:`1px solid ${BLUE}`, color:BLUE, fontWeight:600, fontSize:'13.5px', padding:'10px 18px', borderRadius:'8px' }}>
              ⬇ Cover Letter Template
            </a>
          </div>
        </section>

        <section id="community" style={{ marginBottom:'12px' }}>
          <h2 style={{ fontWeight:700, fontSize:'18px', color:'#1a1a1a', marginBottom:'10px' }}>Mentorship & Referrals</h2>
          <p style={{ color:'#666', fontSize:'13.5px', lineHeight:1.7 }}>
            A subject-matter-expert directory, mock interview matching, and a peer referral board are planned
            additions to this page. For now, the guidance above and the templates are available to every job seeker, free.
          </p>
        </section>
      </div>
    </div>
  );
}
