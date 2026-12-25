import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import InstallApp from './InstallApp';
import LanguageSwitcher from './LanguageSwitcher';

const dashboardPath = (role) => ({
  recruiter:   '/recruiter/dashboard',
  admin:       '/admin/dashboard',
  coordinator: '/coordinator/dashboard',
}[role] || '/seeker/dashboard');

export default function Navbar() {
  const { t } = useTranslation();
  const FIND_JOBS_MENU = [
    { label:t('nav.jobSearch'),        to:'/jobs' },
    { label:t('nav.jobsByLocation'),  to:'/jobs?view=location' },
    { label:t('nav.jobsByCompanies'), to:'/jobs?view=companies' },
    { label:t('nav.executiveJobs'),    to:'/jobs?search=Executive' },
    { label:t('nav.remoteJobs'),       to:'/jobs?type=remote' },
    { label:t('nav.salaries'),          to:'/jobs?view=salaries' },
  ];
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isEmployerContext = location.pathname.startsWith('/employers');
  const [open, setOpen] = useState(false);
  const [findJobsOpen, setFindJobsOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    api.get('/settings').then(r => setLogoUrl(r.data?.headerLogoUrl || null)).catch(() => {});
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setFindJobsOpen(false);
    };
    document.addEventListener('click', onClickOutside);
    return () => document.removeEventListener('click', onClickOutside);
  }, []);

  useEffect(() => {
    const onEscape = (e) => { if (e.key === 'Escape') { setOpen(false); setFindJobsOpen(false); } };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };

  return (
    <nav style={{ background:'#1a237e', position:'sticky', top:0, zIndex:50, boxShadow:'0 1px 3px rgba(0,0,0,0.2)' }}>
      <div style={{ maxWidth:'1320px', margin:'0 auto', padding:'0 16px', display:'flex', alignItems:'center', justifyContent:'space-between', height:'86px' }}>

        {/* Logo */}
        <Link to="/" onClick={() => setOpen(false)} style={{ display:'flex', alignItems:'center', gap:'12px', flexShrink:0 }}>
          {logoUrl && (
            <span style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 }}>
              <img src={logoUrl} alt="Logo" style={{
                width:'54px', height:'54px', objectFit:'cover', borderRadius:'50%', display:'block',
                filter:'drop-shadow(0 2px 6px rgba(0,0,0,0.35))',
              }} />
              <span style={{ color:'rgba(255,255,255,0.8)', fontSize:'9.5px', fontWeight:600, lineHeight:1.25, textAlign:'center', marginTop:'3px', letterSpacing:'0.01em' }}>
                International Indian<br />Professionals Association
              </span>
            </span>
          )}
          <span style={{ display:'flex', flexDirection:'column', justifyContent:'center', gap:'1px' }}>
            <span style={{ display:'flex', alignItems:'baseline', gap:'6px' }}>
              <span style={{ color:'#FF9933', fontWeight:700, fontSize:'19px' }}>IIPA</span>
              <span style={{ color:'white', fontWeight:600, fontSize:'17px' }}>JOBS</span>
            </span>
            <span className="brand-tagline" style={{
              color:'#FFC766', fontSize:'11.5px', fontWeight:600, letterSpacing:'0.02em',
              fontStyle:'italic', textShadow:'0 1px 2px rgba(0,0,0,0.35)',
            }}>
              Connecting Talents with Opportunities
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display:'flex', alignItems:'center', gap:'22px', fontSize:'14px' }} className="desk-nav" ref={menuRef}>
          <Link to="/" style={{ color:'rgba(255,255,255,0.85)' }} onMouseEnter={e=>e.target.style.color='#FF9933'} onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.85)'}>{t('nav.home')}</Link>

          {isEmployerContext ? (
            <>
              <Link to="/employers?tab=postjob" style={{ color:'rgba(255,255,255,0.85)' }} onMouseEnter={e=>e.target.style.color='#FF9933'} onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.85)'}>{t('nav.postJob')}</Link>
              <Link to="/employers?tab=candidates" style={{ color:'rgba(255,255,255,0.85)' }} onMouseEnter={e=>e.target.style.color='#FF9933'} onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.85)'}>{t('nav.findCandidates')}</Link>
            </>
          ) : (
            <>
              <div style={{ position:'relative' }}>
                <button onClick={() => setFindJobsOpen(o => !o)} aria-haspopup="true" aria-expanded={findJobsOpen}
                  style={{ background:'none', border:'none', color:'rgba(255,255,255,0.85)', fontSize:'14px', cursor:'pointer', display:'flex', alignItems:'center', gap:'4px', padding:0 }}
                  onMouseEnter={e=>e.currentTarget.style.color='#FF9933'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.85)'}>
                  {t('nav.findJobs')} <span style={{ fontSize:'10px', transform: findJobsOpen ? 'rotate(180deg)' : 'none', transition:'transform 0.15s' }}>▾</span>
                </button>
                {findJobsOpen && (
                  <div style={{ position:'absolute', top:'28px', left:0, background:'#fff', borderRadius:'10px', boxShadow:'0 12px 30px rgba(0,0,0,0.2)', minWidth:'190px', overflow:'hidden', zIndex:80 }}>
                    {FIND_JOBS_MENU.map((item, i) => (
                      <Link key={item.label} to={item.to} onClick={() => setFindJobsOpen(false)}
                        style={{ display:'block', padding:'10px 16px', fontSize:'13.5px', color:'#333', borderBottom: i < FIND_JOBS_MENU.length-1 ? '1px solid #f0f0f0' : 'none' }}
                        onMouseEnter={e=>e.target.style.background='#f5f7ff'} onMouseLeave={e=>e.target.style.background='transparent'}>
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/register?role=seeker" style={{ color:'rgba(255,255,255,0.85)' }} onMouseEnter={e=>e.target.style.color='#FF9933'} onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.85)'}>{t('nav.createProfile')}</Link>
              <Link to="/guidance" style={{ color:'rgba(255,255,255,0.85)' }} onMouseEnter={e=>e.target.style.color='#FF9933'} onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.85)'}>{t('nav.guidance')}</Link>
            </>
          )}
        </div>

        {/* Desktop auth */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }} className="desk-nav">
          <LanguageSwitcher variant="desktop" />
          <InstallApp variant="desktop" />
          {user ? (
            <>
              <Link to={dashboardPath(user.role)}
                style={{ color:'rgba(255,255,255,0.85)', fontSize:'14px', maxWidth:'130px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {user.fullName}
              </Link>
              <button onClick={handleLogout}
                style={{ background:'#FF9933', color:'#1a237e', fontWeight:600, fontSize:'13px', padding:'6px 16px', borderRadius:'16px', border:'none' }}>
                {t('nav.logout')}
              </button>
            </>
          ) : isEmployerContext ? (
            <>
              <Link to="/login" style={{ color:'rgba(255,255,255,0.85)', fontSize:'14px' }}>{t('nav.signIn')}</Link>
              <Link to="/register?role=recruiter"
                style={{ background:'linear-gradient(135deg, #0d9488, #0f766e)', color:'#fff', fontWeight:700, fontSize:'13px', padding:'6px 16px', borderRadius:'16px', boxShadow:'0 2px 8px rgba(13,148,136,0.4)' }}>
                {t('nav.registerAsEmployer')}
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color:'rgba(255,255,255,0.85)', fontSize:'14px' }}>{t('nav.signIn')}</Link>
              <Link to="/register?role=seeker"
                style={{ background:'#FF9933', color:'#1a237e', fontWeight:600, fontSize:'13px', padding:'6px 16px', borderRadius:'16px' }}>
                {t('nav.getStarted')}
              </Link>
              <Link to="/employers"
                style={{ background:'linear-gradient(135deg, #0d9488, #0f766e)', color:'#fff', fontWeight:700, fontSize:'13px', padding:'6px 16px', borderRadius:'16px', boxShadow:'0 2px 8px rgba(13,148,136,0.4)' }}>
                {t('nav.areYouEmployer')}
              </Link>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button onClick={() => setOpen(o => !o)} className="mob-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
          style={{ background:'none', border:'none', display:'flex', flexDirection:'column', gap:'5px', padding:'4px' }}>
          <span style={{ display:'block', width:'22px', height:'2px', background:'white', borderRadius:'2px', transition:'all 0.2s', transform: open ? 'rotate(45deg) translate(5px,5px)' : 'none' }} />
          <span style={{ display:'block', width:'22px', height:'2px', background:'white', borderRadius:'2px', opacity: open ? 0 : 1, transition:'all 0.2s' }} />
          <span style={{ display:'block', width:'22px', height:'2px', background:'white', borderRadius:'2px', transition:'all 0.2s', transform: open ? 'rotate(-45deg) translate(5px,-5px)' : 'none' }} />
        </button>
      </div>

      {/* Mobile drawer backdrop */}
      <div className={`mob-backdrop ${open ? 'mob-backdrop-open' : ''}`} onClick={() => setOpen(false)} />

      {/* Mobile drawer */}
      <div className={`mob-drawer ${open ? 'mob-drawer-open' : ''}`}>
        <div style={{ display:'flex', justifyContent:'flex-end', padding:'12px 16px 0' }}>
          <button onClick={() => setOpen(false)} aria-label="Close menu" style={{ background:'none', border:'none', color:'white', fontSize:'22px', lineHeight:1, padding:'4px 8px', cursor:'pointer' }}>×</button>
        </div>
        <div style={{ padding:'4px 20px 24px', display:'flex', flexDirection:'column', gap:'4px' }}>
          <Link to="/" onClick={() => setOpen(false)} style={{ color:'rgba(255,255,255,0.85)', fontSize:'16px', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>{t('nav.home')}</Link>
          {isEmployerContext ? (
            <>
              <Link to="/employers?tab=postjob" onClick={() => setOpen(false)} style={{ color:'rgba(255,255,255,0.85)', fontSize:'16px', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>{t('nav.postJob')}</Link>
              <Link to="/employers?tab=candidates" onClick={() => setOpen(false)} style={{ color:'rgba(255,255,255,0.85)', fontSize:'16px', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>{t('nav.findCandidates')}</Link>
            </>
          ) : (
            <>
              {FIND_JOBS_MENU.map(item => (
                <Link key={item.label} to={item.to} onClick={() => setOpen(false)}
                  style={{ color:'rgba(255,255,255,0.7)', fontSize:'14px', padding:'10px 0 10px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                  {item.label}
                </Link>
              ))}
              <Link to="/register?role=seeker" onClick={() => setOpen(false)} style={{ color:'rgba(255,255,255,0.85)', fontSize:'16px', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>{t('nav.createProfile')}</Link>
              <Link to="/guidance" onClick={() => setOpen(false)} style={{ color:'rgba(255,255,255,0.85)', fontSize:'16px', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>{t('nav.guidance')}</Link>
            </>
          )}

          <div style={{ paddingTop:'16px', display:'flex', flexDirection:'column', gap:'10px' }}>
            <LanguageSwitcher variant="mobile" />
            <InstallApp variant="mobile" />
            {user ? (
              <>
                <Link to={dashboardPath(user.role)} onClick={() => setOpen(false)}
                  style={{ color:'rgba(255,255,255,0.85)', fontSize:'15px' }}>
                  {user.fullName}
                </Link>
                <button onClick={handleLogout}
                  style={{ background:'#FF9933', color:'#1a237e', fontWeight:600, fontSize:'14px', padding:'12px', borderRadius:'8px', border:'none', textAlign:'center' }}>
                  {t('nav.logout')}
                </button>
              </>
            ) : isEmployerContext ? (
              <>
                <Link to="/login" onClick={() => setOpen(false)}
                  style={{ color:'rgba(255,255,255,0.85)', fontSize:'15px', textAlign:'center', padding:'12px', border:'1px solid rgba(255,255,255,0.3)', borderRadius:'8px' }}>
                  {t('nav.signIn')}
                </Link>
                <Link to="/register?role=recruiter" onClick={() => setOpen(false)}
                  style={{ background:'#0d9488', color:'#fff', fontWeight:700, fontSize:'14px', padding:'12px', borderRadius:'8px', textAlign:'center' }}>
                  {t('nav.registerAsEmployer')}
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}
                  style={{ color:'rgba(255,255,255,0.85)', fontSize:'15px', textAlign:'center', padding:'12px', border:'1px solid rgba(255,255,255,0.3)', borderRadius:'8px' }}>
                  {t('nav.signIn')}
                </Link>
                <Link to="/register?role=seeker" onClick={() => setOpen(false)}
                  style={{ background:'#FF9933', color:'#1a237e', fontWeight:600, fontSize:'14px', padding:'12px', borderRadius:'8px', textAlign:'center' }}>
                  {t('nav.getStarted')}
                </Link>
                <Link to="/employers" onClick={() => setOpen(false)}
                  style={{ background:'#0d9488', color:'#fff', fontWeight:700, fontSize:'14px', padding:'12px', borderRadius:'8px', textAlign:'center' }}>
                  {t('nav.areYouEmployer')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .desk-nav { display: flex; }
        .mob-menu { display: none; }
        @media (max-width: 480px) {
          .brand-tagline { display: none !important; }
        }
        @media (max-width: 900px) {
          .desk-nav { display: none !important; }
          .mob-menu { display: flex !important; }
        }
        .mob-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,0); pointer-events: none;
          transition: background 0.25s ease; z-index: 60;
        }
        .mob-backdrop-open { background: rgba(0,0,0,0.45); pointer-events: auto; }
        .mob-drawer {
          position: fixed; top: 0; right: 0; height: 100vh; width: min(82vw, 320px);
          background: #1a237e; box-shadow: -8px 0 24px rgba(0,0,0,0.3);
          transform: translateX(100%); transition: transform 0.28s ease; z-index: 61;
          overflow-y: auto;
        }
        .mob-drawer-open { transform: translateX(0); }
      `}</style>
    </nav>
  );
}
