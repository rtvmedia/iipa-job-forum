import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSavedJobs } from '../../context/SavedJobsContext';
import useSEO from '../../hooks/useSEO';
import { workAuthLabel, nationalityOpenLabel, REPORT_REASONS } from '../../constants/jobFields';

const BLUE = '#0a66c2';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const savedCtx = useSavedJobs();
  const navigate = useNavigate();
  const [job, setJob]           = useState(null);
  useSEO({
    path: `/jobs/${id}`,
    title: job ? `${job.title} at ${job.company}` : 'Job Details',
    description: job ? `${job.title} at ${job.company}${job.location ? ` — ${job.location}` : ''}. Apply on IIPA Jobs.` : undefined,
  });
  const [loading, setLoading]   = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied]   = useState(false);
  const [cover, setCover]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError]       = useState('');
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportError, setReportError] = useState('');
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => setJob(r.data)).catch(() => navigate('/jobs')).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user || !job?.company) return;
    api.get('/company-follows/status', { params: { company: job.company } })
      .then(r => setFollowing(r.data.following)).catch(() => {});
  }, [user, job?.company]);

  const toggleFollow = async () => {
    if (!user) return navigate('/login');
    setFollowBusy(true);
    try {
      const r = await api.post('/company-follows/toggle', { company: job.company });
      setFollowing(r.data.following);
    } catch { /* ignore */ } finally { setFollowBusy(false); }
  };

  const handleApply = async e => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setApplying(true); setError('');
    try {
      await api.post('/applications', { jobId: id, coverLetter: cover });
      setApplied(true); setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Application failed');
    } finally { setApplying(false); }
  };

  const handleReport = async e => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!reportReason) { setReportError('Please choose a reason.'); return; }
    setReportSubmitting(true); setReportError('');
    try {
      await api.post('/job-reports', { jobId: id, reason: reportReason, details: reportDetails });
      setReportSubmitted(true); setShowReport(false);
    } catch (err) {
      setReportError(err.response?.data?.message || 'Could not submit report');
    } finally { setReportSubmitting(false); }
  };

  if (loading) return <div style={{ textAlign:'center', padding:'60px', color:'#999' }}>Loading...</div>;
  if (!job)    return null;

  const isSaved = savedCtx?.savedIds?.has(job.id);
  const currency = job.currency || 'INR';
  const salary = job.salaryMin ? `${currency} ${(job.salaryMin/1000).toFixed(0)}k – ${(job.salaryMax/1000).toFixed(0)}k / month` : 'Not disclosed';
  const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box', resize:'none' };
  const hasAllowances = job.housingAllowance || job.transportAllowance || job.otherAllowance;
  const hasIntlDetails = hasAllowances || job.workAuthStatus || job.nationalityOpen || job.requiredAccreditation || job.contractRegistered;
  const isNew = job.createdAt && (Date.now() - new Date(job.createdAt).getTime()) < 48 * 60 * 60 * 1000;

  return (
    <div style={{ maxWidth:'800px', margin:'0 auto', padding:'24px 16px' }}>
      <Link to="/jobs" style={{ fontSize:'13px', color:BLUE, fontWeight:500, display:'inline-block', marginBottom:'16px' }}>← Back to Jobs</Link>

      <div style={{ background:'#fff', borderRadius:'8px', border:'1px solid #e0e0e0', overflow:'hidden' }}>
        {/* Header */}
        <div style={{ background:'linear-gradient(135deg, #062b56 0%, #0a4a8c 100%)', padding:'24px' }}>
          <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'flex-start', gap:'12px' }}>
            <div style={{ flex:1, minWidth:0 }}>
              <h1 style={{ fontWeight:700, fontSize:'clamp(1.2rem,3vw,1.6rem)', color:'white', lineHeight:1.2, marginBottom:'6px', display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
                {job.title}
                {isNew && (
                  <span style={{ background:'#fce7f3', color:'#9d174d', fontSize:'11px', fontWeight:700, padding:'3px 10px', borderRadius:'10px' }}>🆕 New</span>
                )}
              </h1>
              <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
                <p style={{ color:'rgba(255,255,255,0.75)', fontSize:'15px' }}>{job.company}</p>
                {job.recruiter?.companyVerified && (
                  <span title="This employer's business details have been verified by IIPA Jobs"
                    style={{ background:'rgba(255,255,255,0.15)', color:'#fff', fontSize:'11.5px', fontWeight:700, padding:'3px 10px', borderRadius:'10px' }}>
                    ✓ Verified Employer
                  </span>
                )}
                <button onClick={toggleFollow} disabled={followBusy}
                  style={{
                    background: following ? '#FF9933' : 'rgba(255,255,255,0.15)',
                    color: following ? '#1a237e' : '#fff',
                    border:'none', borderRadius:'12px', fontSize:'11.5px', fontWeight:700, padding:'4px 12px',
                    cursor: followBusy ? 'not-allowed' : 'pointer', opacity: followBusy ? 0.6 : 1,
                  }}>
                  {following ? '✓ Following' : '+ Follow this company'}
                </button>
                {job.responseRate !== null && job.responseRate !== undefined && (
                  <span title="Share of applicants this employer has moved past 'applied' on IIPA Jobs"
                    style={{ background:'rgba(255,255,255,0.15)', color:'#fff', fontSize:'11.5px', fontWeight:700, padding:'4px 12px', borderRadius:'12px' }}>
                    📈 {job.responseRate}% Response Rate
                  </span>
                )}
                {job.matchScore != null && (
                  <span title={job.matchScore.missing?.length ? `Not matched: ${job.matchScore.missing.join(', ')}` : 'All your skills match this job'}
                    style={{ background:'rgba(255,255,255,0.15)', color:'#fff', fontSize:'11.5px', fontWeight:700, padding:'4px 12px', borderRadius:'12px' }}>
                    🎯 {job.matchScore.percent}% Match with Your Skills
                  </span>
                )}
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'10px', flexShrink:0 }}>
              {user?.role === 'seeker' && (
                <button onClick={() => savedCtx?.toggleSave(job.id)} title={isSaved ? 'Unsave job' : 'Save job'}
                  style={{ background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'12px', cursor:'pointer', fontSize:'18px', padding:'4px 10px', lineHeight:1, color: isSaved ? '#FFC766' : '#fff' }}>
                  {isSaved ? '★' : '☆'}
                </button>
              )}
              <span style={{ background:'rgba(255,255,255,0.15)', color:'white', fontSize:'12px', fontWeight:600, padding:'4px 12px', borderRadius:'12px', textTransform:'capitalize', whiteSpace:'nowrap' }}>
                {job.type}
              </span>
            </div>
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'16px', marginTop:'14px', fontSize:'13px', color:'rgba(255,255,255,0.7)' }}>
            <span>📍 {job.location || 'India'}</span>
            <span>💼 {job.category}</span>
            <span>💰 {salary}</span>
            {job.deadline && <span>📅 Deadline: {new Date(job.deadline).toLocaleDateString('en-IN')}</span>}
          </div>
        </div>

        <div style={{ padding:'24px' }}>
          <section style={{ marginBottom:'24px' }}>
            <h2 style={{ fontWeight:700, fontSize:'16px', color:'#1a1a1a', marginBottom:'10px' }}>About this Role</h2>
            <p style={{ color:'#444', lineHeight:1.7, fontSize:'14px' }}>{job.description}</p>
          </section>

          {job.requirements && (
            <section style={{ marginBottom:'24px' }}>
              <h2 style={{ fontWeight:700, fontSize:'16px', color:'#1a1a1a', marginBottom:'10px' }}>Requirements</h2>
              <p style={{ color:'#444', lineHeight:1.7, fontSize:'14px' }}>{job.requirements}</p>
            </section>
          )}

          {hasIntlDetails && (
            <section style={{ marginBottom:'24px', background:'#f7f9fc', border:'1px solid #e5eaf2', borderRadius:'8px', padding:'16px 18px' }}>
              <h2 style={{ fontWeight:700, fontSize:'15px', color:'#1a1a1a', marginBottom:'10px' }}>Additional Hiring Details</h2>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'10px 20px', fontSize:'13.5px', color:'#333' }}>
                {hasAllowances && (
                  <div>
                    <strong>Allowances:</strong>{' '}
                    {[
                      job.housingAllowance && `Housing ${currency} ${job.housingAllowance}`,
                      job.transportAllowance && `Transport ${currency} ${job.transportAllowance}`,
                      job.otherAllowance && `Other ${currency} ${job.otherAllowance}`,
                    ].filter(Boolean).join(' · ')}
                  </div>
                )}
                {job.workAuthStatus && (
                  <div><strong>Work Authorization:</strong> {workAuthLabel(job.workAuthStatus)}</div>
                )}
                {job.nationalityOpen && (
                  <div>
                    <strong>Open to all nationalities:</strong> {nationalityOpenLabel(job.nationalityOpen)}
                    <div style={{ fontSize:'11px', color:'#999' }}>Employer-declared, not legal advice.</div>
                  </div>
                )}
                {job.requiredAccreditation && (
                  <div><strong>Required License/Accreditation:</strong> {job.requiredAccreditation}</div>
                )}
                {job.contractRegistered && (
                  <div>✅ Employment contract will be officially registered with the relevant labor authority</div>
                )}
              </div>
            </section>
          )}

          <section style={{ marginBottom:'24px', background:'#fff7ea', border:'1px solid #f3dcae', borderRadius:'8px', padding:'16px 18px' }}>
            <h2 style={{ fontWeight:700, fontSize:'14px', color:'#7a5a12', marginBottom:'8px' }}>🛡️ Is this job real? Stay safe while applying</h2>
            <ul style={{ color:'#7a5a12', fontSize:'13px', lineHeight:1.7, paddingLeft:'18px', marginBottom:'10px' }}>
              <li>IIPA Jobs never charges candidates. Never pay for a visa, job, medical test, training or interview.</li>
              <li>A real employer won't ask for bank details, OTPs, or payment before an offer.</li>
              <li>Verify the company independently before sharing personal documents.</li>
            </ul>
            <Link to="/safety" style={{ fontSize:'12.5px', color:BLUE, fontWeight:600 }}>More safe-hiring guidance →</Link>
            {' · '}
            <button onClick={() => { if (!user) return navigate('/login'); setShowReport(s => !s); }}
              style={{ background:'none', border:'none', color:'#c62828', fontWeight:600, fontSize:'12.5px', cursor:'pointer', padding:0 }}>
              🚩 Report this job
            </button>

            {reportSubmitted && (
              <div style={{ marginTop:'12px', background:'#e8f5e9', border:'1px solid #c8e6c9', borderRadius:'6px', padding:'10px 14px', color:'#2e7d32', fontSize:'13px' }}>
                Thank you — our team will review this report.
              </div>
            )}

            {showReport && (
              <form onSubmit={handleReport} style={{ marginTop:'12px', display:'flex', flexDirection:'column', gap:'10px' }}>
                <select value={reportReason} onChange={e => setReportReason(e.target.value)}
                  style={{ ...inp, resize:'auto' }}>
                  <option value="">Select a reason…</option>
                  {REPORT_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <textarea value={reportDetails} onChange={e => setReportDetails(e.target.value)} rows={3} style={inp}
                  placeholder="Any additional details (optional)…" />
                {reportError && <p style={{ color:'#c62828', fontSize:'13px' }}>{reportError}</p>}
                <div style={{ display:'flex', gap:'10px' }}>
                  <button type="submit" disabled={reportSubmitting}
                    style={{ background:'#c62828', color:'#fff', fontWeight:600, fontSize:'13px', padding:'8px 18px', borderRadius:'16px', border:'none', cursor:reportSubmitting?'not-allowed':'pointer' }}>
                    {reportSubmitting ? 'Submitting…' : 'Submit Report'}
                  </button>
                  <button type="button" onClick={() => setShowReport(false)}
                    style={{ color:'#555', fontSize:'13px', padding:'8px 18px', borderRadius:'16px', border:'1px solid #ccc', background:'#fff', cursor:'pointer' }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          <div style={{ borderTop:'1px solid #e8e8e8', paddingTop:'20px' }}>
            {!job.isActive ? (
              <div style={{ background:'#f0f0f0', border:'1px solid #ddd', borderRadius:'6px', padding:'14px 16px', color:'#666', fontSize:'14px' }}>
                This job posting is closed and no longer accepting applications.
              </div>
            ) : user?.role === 'seeker' && (
              applied ? (
                <div style={{ background:'#e8f5e9', border:'1px solid #c8e6c9', borderRadius:'6px', padding:'14px 16px', color:'#2e7d32', fontSize:'14px' }}>
                  ✅ Application submitted successfully!
                </div>
              ) : showForm ? (
                <form onSubmit={handleApply} style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                  <textarea value={cover} onChange={e => setCover(e.target.value)} rows={5} style={inp}
                    onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'}
                    placeholder="Cover letter (optional) — tell the employer why you're a great fit..." />
                  {error && <p style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'10px' }}>
                    <button type="submit" disabled={applying}
                      style={{ background:BLUE, color:'#fff', fontWeight:600, fontSize:'14px', padding:'10px 24px', borderRadius:'20px', border:'none', opacity:applying?0.6:1, cursor:applying?'not-allowed':'pointer' }}>
                      {applying ? 'Submitting…' : 'Submit Application'}
                    </button>
                    <button type="button" onClick={() => setShowForm(false)}
                      style={{ color:'#555', fontSize:'14px', padding:'10px 24px', borderRadius:'20px', border:'1px solid #ccc', background:'#fff', cursor:'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button onClick={() => setShowForm(true)}
                  style={{ background:BLUE, color:'#fff', fontWeight:700, fontSize:'14px', padding:'11px 32px', borderRadius:'20px', border:'none', cursor:'pointer' }}>
                  Apply for this Position
                </button>
              )
            )}

            {job.isActive && !user && (
              <Link to="/login"
                style={{ display:'inline-block', background:BLUE, color:'#fff', fontWeight:700, fontSize:'14px', padding:'11px 32px', borderRadius:'20px' }}>
                Sign In to Apply
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
