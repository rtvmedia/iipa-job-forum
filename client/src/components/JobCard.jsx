import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSavedJobs } from '../context/SavedJobsContext';

const TYPE_COLORS = {
  'full-time':  { bg:'#e8f1fb', color:'#0a66c2' },
  'part-time':  { bg:'#e8f5e9', color:'#057642' },
  'contract':   { bg:'#fff3e0', color:'#b45309' },
  'remote':     { bg:'#f3e8ff', color:'#6b21a8' },
  'internship': { bg:'#fce7f3', color:'#9d174d' },
};

export default function JobCard({ job }) {
  const { user } = useAuth();
  const savedCtx = useSavedJobs();
  const salary = job.salaryMin
    ? `${job.currency || 'INR'} ${(job.salaryMin/1000).toFixed(0)}k – ${(job.salaryMax/1000).toFixed(0)}k`
    : 'Salary not disclosed';
  const tc = TYPE_COLORS[job.type] || { bg:'#f5f5f5', color:'#444' };
  const isSaved = savedCtx?.savedIds?.has(job.id);
  const isNew = job.createdAt && (Date.now() - new Date(job.createdAt).getTime()) < 48 * 60 * 60 * 1000;

  return (
    <div style={{ background:'#fff', borderRadius:'8px', border:'1px solid #e0e0e0', padding:'16px', transition:'box-shadow 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow='0 2px 10px rgba(0,0,0,0.1)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow='none'}>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'8px', marginBottom:'8px' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <Link to={`/jobs/${job.id}`} style={{ fontWeight:600, color:'#0a66c2', fontSize:'15px', display:'flex', alignItems:'center', gap:'6px' }}
            onMouseEnter={e=>e.currentTarget.style.color='#004182'} onMouseLeave={e=>e.currentTarget.style.color='#0a66c2'}>
            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{job.title}</span>
            {isNew && (
              <span style={{ background:'#fce7f3', color:'#9d174d', fontSize:'10px', fontWeight:700, padding:'2px 8px', borderRadius:'10px', whiteSpace:'nowrap', flexShrink:0 }}>🆕 New</span>
            )}
          </Link>
          <p style={{ color:'#555', fontSize:'13px', marginTop:'2px', display:'flex', alignItems:'center', gap:'6px' }}>
            {job.company}
            {job.recruiter?.companyVerified && (
              <span title="This employer's business details have been verified by IIPA Jobs" style={{ background:'#e8f1fb', color:'#0a66c2', fontSize:'10px', fontWeight:700, padding:'1px 7px', borderRadius:'9px', whiteSpace:'nowrap' }}>✓ Verified</span>
            )}
          </p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'8px', flexShrink:0 }}>
          {user?.role === 'seeker' && (
            <button onClick={() => savedCtx?.toggleSave(job.id)} aria-label={isSaved ? 'Unsave job' : 'Save job'} aria-pressed={isSaved}
              style={{ background:'none', border:'none', cursor:'pointer', fontSize:'17px', padding:0, lineHeight:1, color: isSaved ? '#d97706' : '#bbb' }}>
              {isSaved ? '★' : '☆'}
            </button>
          )}
          <span style={{ background:tc.bg, color:tc.color, fontSize:'11px', fontWeight:600, padding:'3px 10px', borderRadius:'12px', whiteSpace:'nowrap', textTransform:'capitalize' }}>
            {job.type}
          </span>
        </div>
      </div>

      {job.matchScore != null && (
        <p title={job.matchScore.matched?.length ? `Matches: ${job.matchScore.matched.join(', ')}` : undefined}
          style={{ fontSize:'12px', fontWeight:700, color: job.matchScore.percent >= 50 ? '#057642' : '#b45309', marginBottom:'8px' }}>
          🎯 {job.matchScore.percent}% match with your skills
        </p>
      )}

      <div style={{ display:'flex', flexWrap:'wrap', gap:'12px', fontSize:'13px', color:'#666', marginBottom:'10px' }}>
        <span>📍 {job.location || 'India'}</span>
        <span>💼 {job.category || 'General'}</span>
        <span style={{ color:'#057642', fontWeight:500 }}>💰 {salary}</span>
        {job.workAuthStatus === 'transfer_available' && (
          <span style={{ background:'#e8f1fb', color:'#0a66c2', fontWeight:600, padding:'2px 8px', borderRadius:'10px' }}>🔄 Transfer Available</span>
        )}
      </div>

      {job.deadline && (
        <p style={{ fontSize:'12px', color:'#999', marginBottom:'10px' }}>
          Deadline: {new Date(job.deadline).toLocaleDateString('en-IN')}
        </p>
      )}

      <Link to={`/jobs/${job.id}`}
        style={{ display:'inline-block', fontSize:'13px', fontWeight:600, color:'#0a66c2', border:'1px solid #0a66c2', padding:'5px 14px', borderRadius:'16px', transition:'all 0.15s' }}
        onMouseEnter={e=>{ e.currentTarget.style.background='#0a66c2'; e.currentTarget.style.color='#fff'; }}
        onMouseLeave={e=>{ e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#0a66c2'; }}>
        View Details
      </Link>
    </div>
  );
}
