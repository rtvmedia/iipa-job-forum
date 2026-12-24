import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { CATEGORIES } from '../../constants/categories';
import { CURRENCIES, WORK_AUTH_OPTIONS, NATIONALITY_OPEN_OPTIONS } from '../../constants/jobFields';

const BLUE = '#0a66c2';
const TYPES = ['full-time','part-time','contract','remote','internship'];
const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box' };

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title:'', company:'', location:'', type:'full-time', category:CATEGORIES[0], description:'', requirements:'',
    currency:'INR', salaryMin:'', salaryMax:'', housingAllowance:'', transportAllowance:'', otherAllowance:'', deadline:'',
    workAuthStatus:'', nationalityOpen:'', requiredAccreditation:'', contractRegistered:false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const num = v => v !== '' && v !== null && v !== undefined ? Number(v) : null;
      await api.post('/jobs', {
        ...form,
        salaryMin: num(form.salaryMin), salaryMax: num(form.salaryMax),
        housingAllowance: num(form.housingAllowance), transportAllowance: num(form.transportAllowance), otherAllowance: num(form.otherAllowance),
        workAuthStatus: form.workAuthStatus || null, nationalityOpen: form.nationalityOpen || null,
      });
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job');
    } finally { setSaving(false); }
  };

  const focus = e => e.target.style.borderColor = BLUE;
  const blur  = e => e.target.style.borderColor = '#ddd';

  return (
    <div style={{ maxWidth:'680px', margin:'0 auto', padding:'24px 16px' }}>
      <button onClick={() => navigate('/recruiter/dashboard')}
        style={{ background:'none', border:'none', color:BLUE, fontSize:'14px', fontWeight:500, cursor:'pointer', marginBottom:'16px', padding:0 }}>
        ← Back to Dashboard
      </button>

      <div style={{ background:'white', borderRadius:'8px', boxShadow:'0 0 0 1px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden' }}>
        <div style={{ background:'linear-gradient(135deg, #062b56 0%, #0a4a8c 100%)', padding:'20px 24px' }}>
          <h1 style={{ color:'white', fontWeight:700, fontSize:'18px' }}>Post a New Job</h1>
          <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'13px', marginTop:'4px' }}>Fill in the details to publish your vacancy</p>
        </div>

        <div style={{ margin:'20px 24px 0', background:'#fff7ea', border:'1px solid #f3dcae', borderRadius:'6px', padding:'10px 14px', fontSize:'12.5px', color:'#7a5a12' }}>
          <strong>IIPA Jobs never charges candidates</strong>, and employers may not either — no registration fee, deposit, visa fee or "processing" charge of any kind. Postings with payment language or no real company name are rejected automatically.
        </div>

        <form onSubmit={handleSubmit} style={{ padding:'24px', display:'flex', flexDirection:'column', gap:'16px' }}>
          <div>
            <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-job-title">Job Title *</label>
            <input id="pj-job-title" required value={form.title} onChange={e=>set('title',e.target.value)}
              style={inp} onFocus={focus} onBlur={blur} placeholder="e.g. Senior React Developer" />
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-company">Company *</label>
              <input id="pj-company" required value={form.company} onChange={e=>set('company',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} placeholder="Company name" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-location">Location</label>
              <input id="pj-location" value={form.location} onChange={e=>set('location',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} placeholder="Mumbai / Remote" />
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-job-type">Job Type</label>
              <select id="pj-job-type" value={form.type} onChange={e=>set('type',e.target.value)} style={inp}>
                {TYPES.map(t => <option key={t} value={t} style={{ textTransform:'capitalize' }}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-category">Category</label>
              <select id="pj-category" value={form.category} onChange={e=>set('category',e.target.value)} style={inp}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-job-description">Job Description *</label>
            <textarea id="pj-job-description" required value={form.description} onChange={e=>set('description',e.target.value)} rows={5}
              style={{ ...inp, resize:'none' }} onFocus={focus} onBlur={blur}
              placeholder="Describe the role, responsibilities, and team…" />
          </div>

          <div>
            <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-requirements">Requirements</label>
            <textarea id="pj-requirements" value={form.requirements} onChange={e=>set('requirements',e.target.value)} rows={3}
              style={{ ...inp, resize:'none' }} onFocus={focus} onBlur={blur}
              placeholder="Skills, experience, qualifications required…" />
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'12px' }}>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-currency">Currency</label>
              <select id="pj-currency" value={form.currency} onChange={e=>set('currency',e.target.value)} style={inp}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-min-salary-form">Min Salary ({form.currency})</label>
              <input id="pj-min-salary-form" type="number" value={form.salaryMin} onChange={e=>set('salaryMin',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} placeholder="80000" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-max-salary-form">Max Salary ({form.currency})</label>
              <input id="pj-max-salary-form" type="number" value={form.salaryMax} onChange={e=>set('salaryMax',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} placeholder="150000" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-deadline">Deadline</label>
              <input id="pj-deadline" type="date" value={form.deadline} onChange={e=>set('deadline',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} />
            </div>
          </div>

          <div>
            <p style={{ fontSize:'12px', fontWeight:600, color:'#555', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'0.04em' }}>
              Allowances (optional, {form.currency})
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px' }}>
              <div>
                <label style={{ display:'block', fontSize:'12.5px', color:'#555', marginBottom:'5px' }} htmlFor="pj-housing">Housing</label>
                <input id="pj-housing" type="number" value={form.housingAllowance} onChange={e=>set('housingAllowance',e.target.value)}
                  style={inp} onFocus={focus} onBlur={blur} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'12.5px', color:'#555', marginBottom:'5px' }} htmlFor="pj-transport">Transport</label>
                <input id="pj-transport" type="number" value={form.transportAllowance} onChange={e=>set('transportAllowance',e.target.value)}
                  style={inp} onFocus={focus} onBlur={blur} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'12.5px', color:'#555', marginBottom:'5px' }} htmlFor="pj-other">Other</label>
                <input id="pj-other" type="number" value={form.otherAllowance} onChange={e=>set('otherAllowance',e.target.value)}
                  style={inp} onFocus={focus} onBlur={blur} />
              </div>
            </div>
          </div>

          <div style={{ borderTop:'1px solid #eee', paddingTop:'16px' }}>
            <p style={{ fontSize:'12px', fontWeight:600, color:'#555', marginBottom:'12px', textTransform:'uppercase', letterSpacing:'0.04em' }}>
              International Hiring Details (optional)
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
              <div>
                <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-work-authorization-status">Work Authorization Status</label>
                <select id="pj-work-authorization-status" value={form.workAuthStatus} onChange={e=>set('workAuthStatus',e.target.value)} style={inp}>
                  {WORK_AUTH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-open-to-candidates">Open to candidates of any nationality?</label>
                <select id="pj-open-to-candidates" value={form.nationalityOpen} onChange={e=>set('nationalityOpen',e.target.value)} style={inp}>
                  {NATIONALITY_OPEN_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <p style={{ fontSize:'11px', color:'#999', marginTop:'3px' }}>Employer-declared, not legal advice.</p>
              </div>
            </div>
            <div style={{ marginBottom:'12px' }}>
              <label style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }} htmlFor="pj-required-license-accreditation">Required License / Accreditation (if any)</label>
              <input id="pj-required-license-accreditation" value={form.requiredAccreditation} onChange={e=>set('requiredAccreditation',e.target.value)}
                style={inp} onFocus={focus} onBlur={blur} placeholder="e.g. Professional engineering license, healthcare registration, trade certification" />
            </div>
            <label style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', color:'#333' }}>
              <input type="checkbox" checked={form.contractRegistered} onChange={e=>set('contractRegistered',e.target.checked)} />
              The employment contract will be officially registered with the relevant labor authority
            </label>
          </div>

          {error && <p role="alert" style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}

          <button type="submit" disabled={saving}
            style={{ background:BLUE, color:'white', fontWeight:600, fontSize:'14px', padding:'12px', borderRadius:'20px', border:'none', opacity:saving?0.6:1, cursor:saving?'not-allowed':'pointer' }}>
            {saving ? 'Publishing…' : 'Publish Job'}
          </button>
        </form>
      </div>
    </div>
  );
}
