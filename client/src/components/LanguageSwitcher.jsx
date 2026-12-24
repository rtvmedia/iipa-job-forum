import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, RTL_LANGUAGES } from '../i18n';

// Keeps <html lang>/<html dir> in sync with the chosen language so the whole page — not
// just translated strings — flips to right-to-left for Arabic and Urdu.
export const applyDocumentDirection = (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = RTL_LANGUAGES.includes(lng) ? 'rtl' : 'ltr';
};

export default function LanguageSwitcher({ variant = 'desktop' }) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => { applyDocumentDirection(i18n.language); }, [i18n.language]);

  useEffect(() => {
    const onClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('click', onClickOutside);
    return () => document.removeEventListener('click', onClickOutside);
  }, []);

  const change = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('language', code);
    setOpen(false);
  };

  const current = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0];

  if (variant === 'mobile') {
    return (
      <select value={i18n.language} onChange={e => change(e.target.value)} aria-label="Language"
        style={{ background:'rgba(255,255,255,0.1)', color:'#fff', fontSize:'14px', padding:'10px 12px', borderRadius:'8px', border:'1px solid rgba(255,255,255,0.3)', width:'100%' }}>
        {LANGUAGES.map(l => <option key={l.code} value={l.code} style={{ color:'#000' }}>{l.label}</option>)}
      </select>
    );
  }

  return (
    <div style={{ position:'relative' }} ref={ref}>
      <button onClick={() => setOpen(o => !o)} aria-haspopup="true" aria-expanded={open} aria-label="Change language"
        style={{ background:'none', border:'1px solid rgba(255,255,255,0.3)', color:'rgba(255,255,255,0.85)', fontSize:'13px', padding:'5px 10px', borderRadius:'14px', cursor:'pointer', display:'flex', alignItems:'center', gap:'4px' }}>
        🌐 {current.label}
      </button>
      {open && (
        <div style={{ position:'absolute', top:'30px', right:0, background:'#fff', borderRadius:'8px', boxShadow:'0 8px 24px rgba(0,0,0,0.2)', minWidth:'140px', overflow:'hidden', zIndex:90 }}>
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={() => change(l.code)}
              style={{ display:'block', width:'100%', textAlign:'left', padding:'9px 14px', fontSize:'13.5px', color: l.code===i18n.language ? '#0a66c2' : '#333', fontWeight: l.code===i18n.language ? 700 : 400, background:'none', border:'none', cursor:'pointer' }}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
