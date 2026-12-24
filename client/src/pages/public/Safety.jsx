import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import useSEO from '../../hooks/useSEO';
import { REPORT_REASONS } from '../../constants/jobFields';

const BLUE = '#0a66c2';
const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box' };

const TIPS = [
  'IIPA Jobs never charges candidates. Never pay for a visa, job, medical test, training or interview — not to us, and not to any employer or recruiter.',
  'A real employer will not ask for your bank account details, card PIN, or one-time passwords (OTPs) before or during the hiring process.',
  'Verify a company independently — look it up online, check its official website and registration, and be cautious of generic email addresses (Gmail, Yahoo) for a supposedly large employer.',
  'Be wary of vague job descriptions with unusually high pay for little experience, or pressure to "act fast" or decide immediately.',
  'Never share your passport, ID or education certificates with anyone outside a verified, official hiring process.',
  'If a recruiter asks you to pay for travel, a medical test, a "registration" or any processing fee — stop and report it.',
];

export default function Safety() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  useSEO({
    path: '/safety',
    title: 'Stay Safe & Report a Scam',
    description: 'Safe-hiring guidance for job seekers on IIPA Jobs, and how to report a suspicious job posting or employer.',
  });

  const [reason, setReason]   = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!reason) { setError('Please choose a reason.'); return; }
    setSubmitting(true); setError('');
    try {
      await api.post('/job-reports', { reason, details });
      setSubmitted(true); setReason(''); setDetails('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit report');
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <section style={{ background:'linear-gradient(135deg, #062b56 0%, #0a4a8c 100%)', padding:'48px 16px', textAlign:'center' }}>
        <h1 style={{ fontWeight:700, fontSize:'clamp(1.6rem,3vw,2.2rem)', color:'white', marginBottom:'8px' }}>🛡️ {t('safety.title')}</h1>
        <p style={{ color:'rgba(255,255,255,0.75)', maxWidth:'560px', margin:'0 auto', fontSize:'14px', lineHeight:1.6 }}>
          {t('safety.subtitle')}
        </p>
      </section>

      <div style={{ maxWidth:'900px', margin:'0 auto', padding:'40px 16px', display:'grid', gap:'32px' }} className="safety-grid">
        <style>{`.safety-grid { grid-template-columns:1fr; } @media(min-width:768px){ .safety-grid{ grid-template-columns:1fr 1fr; } }`}</style>

        <div>
          <h2 style={{ fontWeight:700, fontSize:'17px', color:'#1a1a1a', marginBottom:'16px' }}>Safe-Hiring Checklist</h2>
          <ul style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {TIPS.map((t, i) => (
              <li key={i} style={{ display:'flex', gap:'10px', color:'#444', fontSize:'13.5px', lineHeight:1.6 }}>
                <span style={{ color:'#057642', flexShrink:0 }}>✓</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ background:'white', borderRadius:'8px', boxShadow:'0 0 0 1px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)', padding:'24px' }}>
          <h2 style={{ fontWeight:700, fontSize:'17px', color:'#1a1a1a', marginBottom:'6px' }}>Report a Scam or Suspicious Job</h2>
          <p style={{ color:'#666', fontSize:'13px', marginBottom:'18px' }}>
            Found a specific job posting that looks suspicious? It's faster to use the "Report this job" button on that job's page. Use this form for a general report.
          </p>
          {submitted ? (
            <div style={{ background:'#e8f5e9', border:'1px solid #c8e6c9', borderRadius:'6px', padding:'14px 16px', color:'#2e7d32', fontSize:'14px' }}>
              ✅ Thank you — our team will review this report.
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <div>
                <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Reason *</label>
                <select required value={reason} onChange={e => setReason(e.target.value)} style={inp}>
                  <option value="">Select a reason…</option>
                  {REPORT_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Details</label>
                <textarea value={details} onChange={e => setDetails(e.target.value)} rows={5} style={{ ...inp, resize:'none' }}
                  placeholder="Company name, job title, or anything else that will help us look into it…" />
              </div>
              {error && <p style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}
              <button type="submit" disabled={submitting}
                style={{ background:BLUE, color:'white', fontWeight:600, fontSize:'14px', padding:'11px', borderRadius:'20px', border:'none', opacity:submitting?0.6:1, cursor:submitting?'not-allowed':'pointer' }}>
                {submitting ? 'Submitting…' : user ? 'Submit Report' : 'Sign In to Report'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
