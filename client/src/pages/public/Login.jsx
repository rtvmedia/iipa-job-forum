import { useState } from 'react';
import api from '../../api/axios';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const BLUE = '#0a66c2';
const inp = { width:'100%', border:'1px solid #ddd', borderRadius:'6px', padding:'10px 12px', fontSize:'14px', outline:'none', boxSizing:'border-box' };

export default function Login() {
  const { login, verifyTwoFactorLogin } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ email:'', password:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [unverified, setUnverified] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [tempToken, setTempToken] = useState(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true); setError(''); setUnverified(false); setResendMsg('');
    try {
      const result = await login(form.email, form.password);
      if (result?.requiresTwoFactor) { setTempToken(result.tempToken); return; }
      navigate(result.role==='recruiter' ? '/recruiter/dashboard' : '/seeker/dashboard');
    } catch (err) {
      setUnverified(err.response?.data?.code === 'EMAIL_NOT_VERIFIED');
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally { setLoading(false); }
  };

  const handleTwoFaSubmit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const user = await verifyTwoFactorLogin(tempToken, twoFaCode, rememberDevice);
      navigate(user.role==='recruiter' ? '/recruiter/dashboard' : '/seeker/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code. Please try again.');
    } finally { setLoading(false); }
  };

  const resend = async () => {
    setResendMsg('');
    try { const { data } = await api.post('/auth/resend-verification', { email: form.email }); setResendMsg(data.message); }
    catch (err) { setResendMsg(err.response?.data?.message || 'Could not send the email right now. Please try again shortly.'); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px 16px', background:'#f3f2ef' }}>
      <div style={{ width:'100%', maxWidth:'400px' }}>
        <div style={{ textAlign:'center', marginBottom:'24px' }}>
          <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:'6px' }}>
            <span style={{ color:'#FF9933', fontWeight:700, fontSize:'22px' }}>IIPA</span>
            <span style={{ color:'#1a237e', fontWeight:600, fontSize:'18px' }}>Jobs</span>
          </Link>
          <h1 style={{ fontWeight:700, color:'#1a1a1a', fontSize:'22px', marginTop:'16px' }}>Sign in</h1>
          <p style={{ color:'#666', fontSize:'14px', marginTop:'4px' }}>Stay updated on your professional world</p>
        </div>

        <div style={{ background:'#fff', borderRadius:'8px', boxShadow:'0 0 0 1px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)', padding:'24px' }}>
          {tempToken ? (
            <form onSubmit={handleTwoFaSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <p style={{ fontSize:'13px', color:'#555' }}>Enter the 6-digit code from your authenticator app.</p>
              <div>
                <label htmlFor="login-2fa-code" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Authentication Code</label>
                <input id="login-2fa-code" type="text" inputMode="numeric" maxLength={6} autoFocus required value={twoFaCode}
                  onChange={e => setTwoFaCode(e.target.value.replace(/\D/g,''))}
                  style={{ ...inp, letterSpacing:'0.3em', fontSize:'18px', textAlign:'center' }}
                  onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'}
                  placeholder="000000" />
              </div>
              <label style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', color:'#555', cursor:'pointer' }}>
                <input type="checkbox" checked={rememberDevice} onChange={e => setRememberDevice(e.target.checked)} />
                Remember this device for 30 days
              </label>
              {error && <p role="alert" style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}
              <button type="submit" disabled={loading || twoFaCode.length !== 6}
                style={{ background:BLUE, color:'#fff', fontWeight:700, fontSize:'15px', padding:'12px', borderRadius:'24px', border:'none', opacity:(loading || twoFaCode.length !== 6)?0.65:1, cursor:(loading || twoFaCode.length !== 6)?'not-allowed':'pointer', marginTop:'4px' }}>
                {loading ? 'Verifying…' : 'Verify & Sign in'}
              </button>
              <button type="button" onClick={() => { setTempToken(null); setTwoFaCode(''); setError(''); setRememberDevice(false); }}
                style={{ background:'none', border:'none', color:'#666', fontSize:'13px', cursor:'pointer', padding:0 }}>
                ← Back to sign in
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            <div>
              <label htmlFor="login-email" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Email</label>
              <input id="login-email" type="email" required value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))}
                style={inp} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'}
                placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="login-password" style={{ display:'block', fontSize:'13px', fontWeight:500, color:'#333', marginBottom:'5px' }}>Password</label>
              <div style={{ position:'relative' }}>
                <input id="login-password" type={showPassword ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))}
                  style={{ ...inp, paddingRight:'38px' }} onFocus={e=>e.target.style.borderColor=BLUE} onBlur={e=>e.target.style.borderColor='#ddd'}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ position:'absolute', right:'8px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:'16px', lineHeight:1, padding:'4px' }}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            {error && <p role="alert" style={{ color:'#c62828', fontSize:'13px' }}>{error}</p>}
            {unverified && (
              <div style={{ background:'#f0f7ff', border:'1px solid #c8e0f9', borderRadius:'6px', padding:'10px 12px', fontSize:'13px', color:'#004182' }}>
                <button type="button" onClick={resend} style={{ background:'none', border:'none', color:BLUE, fontWeight:700, cursor:'pointer', padding:0, textDecoration:'underline' }}>Resend verification email</button>
                {resendMsg && <p style={{ marginTop:'6px', color:'#333' }}>{resendMsg}</p>}
              </div>
            )}
            <button type="submit" disabled={loading}
              style={{ background:BLUE, color:'#fff', fontWeight:700, fontSize:'15px', padding:'12px', borderRadius:'24px', border:'none', opacity:loading?0.65:1, cursor:loading?'not-allowed':'pointer', marginTop:'4px' }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          )}

          {!tempToken && (
            <div style={{ textAlign:'center', marginTop:'18px', paddingTop:'18px', borderTop:'1px solid #e0e0e0' }}>
              <span style={{ fontSize:'13px', color:'#666' }}>New to IIPA Jobs? </span>
              <Link to="/register" style={{ color:BLUE, fontWeight:600, fontSize:'13px' }}>Join now</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
