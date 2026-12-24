import { useState, useEffect } from 'react';
import api from '../../api/axios';

const BLUE = '#0a66c2';
const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box' };

export default function Contact() {
  const [form, setForm] = useState({ name:'', email:'', subject:'', message:'', website:'' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  useEffect(() => { api.get('/settings').then(r => setContactEmail(r.data?.contactEmail || '')).catch(() => {}); }, []);

  return (
    <div>
      <section style={{ background:'linear-gradient(135deg, #062b56 0%, #0a4a8c 100%)', padding:'48px 16px', textAlign:'center' }}>
        <h1 style={{ fontWeight:700, fontSize:'clamp(1.6rem,3vw,2.2rem)', color:'white', marginBottom:'8px' }}>Get in Touch</h1>
        <p style={{ color:'rgba(255,255,255,0.75)', maxWidth:'480px', margin:'0 auto', fontSize:'14px', lineHeight:1.6 }}>
          Questions, feedback, or partnership enquiries — we're here to help.
        </p>
      </section>

      <div style={{ maxWidth: contactEmail ? '900px' : '520px', margin:'0 auto', padding:'40px 16px', display:'grid', gap:'32px' }} className={contactEmail ? 'contact-grid' : ''}>
        <style>{`.contact-grid { grid-template-columns:1fr; } @media(min-width:768px){ .contact-grid{ grid-template-columns:1fr 1fr; } }`}</style>
        {contactEmail && (
          <div>
            <h2 style={{ fontWeight:700, fontSize:'17px', color:'#1a1a1a', marginBottom:'20px' }}>Contact Us</h2>
            <div style={{ display:'flex', alignItems:'flex-start', gap:'14px' }}>
              <span style={{ fontSize:'1.3rem', lineHeight:1 }}>📧</span>
              <div>
                <p style={{ fontSize:'11px', fontWeight:600, color:'#999', textTransform:'uppercase', letterSpacing:'0.05em' }}>Email</p>
                <a href={`mailto:${contactEmail}`} style={{ color:BLUE, fontSize:'14px', marginTop:'2px', display:'inline-block', wordBreak:'break-all' }}>{contactEmail}</a>
              </div>
            </div>
          </div>
        )}

        <div style={{ background:'white', borderRadius:'8px', boxShadow:'0 0 0 1px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)', padding:'24px' }}>
          {sent ? (
            <div style={{ textAlign:'center', padding:'40px 0' }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'12px' }}>✅</div>
              <h3 style={{ fontWeight:700, color:BLUE, fontSize:'18px' }}>Message Sent!</h3>
              <p style={{ color:'#666', fontSize:'14px', marginTop:'6px' }}>Thank you — we'll be in touch soon.</p>
            </div>
          ) : (
            <form onSubmit={async e => {
              e.preventDefault(); setError(''); setSending(true);
              try { await api.post('/contact', form); setSent(true); }
              catch (err) { setError(err.response?.data?.message || 'We could not send your message. Please try again later.'); }
              finally { setSending(false); }
            }} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                <div>
                  <label htmlFor="contact-name" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Name</label>
                  <input id="contact-name" required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                    style={inp} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'} placeholder="Your name" />
                </div>
                <div>
                  <label htmlFor="contact-email" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Email</label>
                  <input id="contact-email" type="email" required value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                    style={inp} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'} placeholder="you@email.com" />
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Subject</label>
                <input id="contact-subject" required value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))}
                  style={inp} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'} placeholder="How can we help?" />
              </div>
              <div>
                <label htmlFor="contact-message" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Message</label>
                <textarea id="contact-message" required rows={5} value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))}
                  style={{ ...inp, resize:'none' }} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'} placeholder="Tell us more…" />
              </div>
              {/* honeypot — hidden from people, bots fill it */}
              <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={e=>setForm(f=>({...f,website:e.target.value}))}
                style={{ position:'absolute', left:'-9999px', width:'1px', height:'1px', opacity:0 }} />
              {error && <p role="alert" style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}
              <button type="submit" disabled={sending}
                style={{ background:BLUE, color:'white', fontWeight:600, fontSize:'14px', padding:'11px', borderRadius:'20px', border:'none', cursor: sending ? 'not-allowed' : 'pointer', opacity: sending ? 0.65 : 1 }}>
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
