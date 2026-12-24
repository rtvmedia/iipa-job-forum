import { useState, useEffect } from 'react';
import api from '../api/axios';

const BLUE = '#0a66c2';
const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box', letterSpacing:'0.3em', textAlign:'center' };

// Shown on the recruiter and admin dashboards — lets the account owner enroll in (or
// remove) TOTP-based two-factor authentication, compatible with Google Authenticator
// and any other standard authenticator app.
export default function TwoFactorSettings() {
  const [status, setStatus]   = useState(null); // { enabled, available }
  const [setup, setSetup]     = useState(null); // { secret, qrCodeDataUrl }
  const [code, setCode]       = useState('');
  const [busy, setBusy]       = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get('/2fa/status').then(r => setStatus(r.data)).catch(() => {});
  }, []);

  if (!status || !status.available) return null;

  const startSetup = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post('/2fa/setup');
      setSetup(data);
    } catch (err) { setError(err.response?.data?.message || 'Could not start setup.'); }
    finally { setBusy(false); }
  };

  const confirmSetup = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      await api.post('/2fa/confirm', { token: code });
      setStatus(s => ({ ...s, enabled: true }));
      setSetup(null); setCode('');
      setMessage('Two-factor authentication is now enabled on your account.');
    } catch (err) { setError(err.response?.data?.message || 'Invalid code.'); }
    finally { setBusy(false); }
  };

  const disable = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      await api.post('/2fa/disable', { token: code });
      setStatus(s => ({ ...s, enabled: false }));
      setCode('');
      setMessage('Two-factor authentication has been disabled.');
    } catch (err) { setError(err.response?.data?.message || 'Invalid code.'); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ background:'#fff', borderRadius:'8px', border:'1px solid #e0e0e0', padding:'20px', marginTop:'20px' }}>
      <h2 style={{ fontWeight:700, color:'#1a1a1a', fontSize:'16px', marginBottom:'6px' }}>🔐 Two-Factor Authentication</h2>
      <p style={{ color:'#666', fontSize:'13px', marginBottom:'14px' }}>
        Add an extra layer of security to your account using an authenticator app like Google Authenticator, Authy, or Microsoft Authenticator.
      </p>

      {message && <p style={{ color:'#057642', fontSize:'13px', marginBottom:'10px' }}>{message}</p>}
      {error && <p style={{ color:'#c62828', fontSize:'13px', marginBottom:'10px' }}>{error}</p>}

      {status.enabled ? (
        <form onSubmit={disable} style={{ display:'flex', flexDirection:'column', gap:'10px', maxWidth:'280px' }}>
          <p style={{ fontSize:'13px', color:'#333' }}>✅ Two-factor authentication is <strong>enabled</strong>.</p>
          <label style={{ fontSize:'12px', color:'#666' }}>Enter a current code to disable it:</label>
          <input style={inp} type="text" inputMode="numeric" maxLength={6} value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g,''))} placeholder="000000" />
          <button type="submit" disabled={busy || code.length !== 6}
            style={{ background:'#fff', color:'#c62828', border:'1px solid #c62828', fontWeight:600, fontSize:'13px', padding:'8px', borderRadius:'18px', cursor: busy ? 'not-allowed' : 'pointer' }}>
            {busy ? 'Working…' : 'Disable Two-Factor Authentication'}
          </button>
        </form>
      ) : setup ? (
        <form onSubmit={confirmSetup} style={{ display:'flex', flexDirection:'column', gap:'12px', maxWidth:'280px' }}>
          <p style={{ fontSize:'13px', color:'#333' }}>1. Scan this QR code in your authenticator app:</p>
          <img src={setup.qrCodeDataUrl} alt="Two-factor authentication QR code" style={{ width:'180px', height:'180px', alignSelf:'center', border:'1px solid #eee', borderRadius:'6px' }} />
          <p style={{ fontSize:'12px', color:'#888' }}>Can't scan it? Enter this code manually: <code style={{ background:'#f5f5f5', padding:'2px 6px', borderRadius:'4px' }}>{setup.secret}</code></p>
          <p style={{ fontSize:'13px', color:'#333' }}>2. Enter the 6-digit code it shows:</p>
          <input style={inp} type="text" inputMode="numeric" maxLength={6} autoFocus value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g,''))} placeholder="000000" />
          <div style={{ display:'flex', gap:'8px' }}>
            <button type="submit" disabled={busy || code.length !== 6}
              style={{ flex:1, background:BLUE, color:'#fff', fontWeight:600, fontSize:'13px', padding:'8px', borderRadius:'18px', border:'none', cursor: busy ? 'not-allowed' : 'pointer' }}>
              {busy ? 'Verifying…' : 'Enable'}
            </button>
            <button type="button" onClick={() => { setSetup(null); setCode(''); setError(''); }}
              style={{ background:'#fff', color:'#666', border:'1px solid #ddd', fontWeight:600, fontSize:'13px', padding:'8px 14px', borderRadius:'18px', cursor:'pointer' }}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p style={{ fontSize:'13px', color:'#333', marginBottom:'10px' }}>Two-factor authentication is currently <strong>disabled</strong>.</p>
          <button onClick={startSetup} disabled={busy}
            style={{ background:BLUE, color:'#fff', fontWeight:600, fontSize:'13px', padding:'8px 16px', borderRadius:'18px', border:'none', cursor: busy ? 'not-allowed' : 'pointer' }}>
            {busy ? 'Starting…' : 'Enable Two-Factor Authentication'}
          </button>
        </>
      )}
    </div>
  );
}
