import { useState, useEffect } from 'react';

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

// Shown to every visitor, signed in or not — a website can only ever prompt the browser's
// own install flow, never install or uninstall itself. "Uninstall" here just surfaces the
// platform-specific steps, since no web API can remove an installed PWA.
export default function InstallApp({ variant = 'desktop' }) {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(() => isStandalone());
  const [showHelp, setShowHelp] = useState(null); // 'install-ios' | 'uninstall' | null

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPromptEvent(e); };
    const onInstalled = () => { setInstalled(true); setPromptEvent(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!promptEvent) { setShowHelp('install-ios'); return; }
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setPromptEvent(null);
  };

  const btnStyle = variant === 'desktop'
    ? { background:'rgba(255,255,255,0.12)', color:'#fff', fontSize:'13px', fontWeight:600, padding:'6px 14px', borderRadius:'16px', border:'1px solid rgba(255,255,255,0.3)', cursor:'pointer' }
    : { color:'rgba(255,255,255,0.85)', fontSize:'15px', textAlign:'center', padding:'12px', border:'1px solid rgba(255,255,255,0.3)', borderRadius:'8px', background:'none', cursor:'pointer', width:'100%' };

  return (
    <>
      {installed ? (
        <button onClick={() => setShowHelp('uninstall')} style={btnStyle}>🗑️ Uninstall App</button>
      ) : (
        <button onClick={handleInstall} style={btnStyle}>📲 Install App</button>
      )}

      {showHelp && (
        <div role="dialog" aria-label={showHelp === 'uninstall' ? 'How to uninstall the app' : 'How to install the app'}
          onClick={() => setShowHelp(null)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background:'#fff', borderRadius:'10px', padding:'22px', maxWidth:'360px', width:'100%' }}>
            <h3 style={{ fontWeight:700, fontSize:'16px', color:'#1a1a1a', marginBottom:'10px' }}>
              {showHelp === 'uninstall' ? 'Uninstall IIPA Jobs' : 'Install IIPA Jobs'}
            </h3>
            <div style={{ fontSize:'13.5px', color:'#444', lineHeight:1.6 }}>
              {showHelp === 'uninstall' ? (
                <ul style={{ paddingLeft:'18px' }}>
                  <li><strong>Android / Desktop Chrome:</strong> open the app, tap the menu (⋮), choose "Uninstall app".</li>
                  <li><strong>iPhone / iPad:</strong> press and hold the IIPA Jobs icon on your Home Screen, then tap "Remove App".</li>
                  <li><strong>Windows:</strong> right-click the app in the Start menu and choose "Uninstall".</li>
                </ul>
              ) : isIOS() ? (
                <ul style={{ paddingLeft:'18px' }}>
                  <li>Tap the <strong>Share</strong> icon in Safari's toolbar.</li>
                  <li>Scroll down and tap <strong>"Add to Home Screen"</strong>.</li>
                  <li>Tap <strong>Add</strong> — IIPA Jobs will appear on your Home Screen like any other app.</li>
                </ul>
              ) : (
                <p>Your browser doesn't support one-tap installs here. Look for an "Install app" or "Add to Home screen" option in your browser's menu.</p>
              )}
            </div>
            <button onClick={() => setShowHelp(null)}
              style={{ marginTop:'16px', background:'#0a66c2', color:'#fff', fontWeight:600, fontSize:'13px', padding:'8px 18px', borderRadius:'16px', border:'none', cursor:'pointer' }}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
