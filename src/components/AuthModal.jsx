// src/components/AuthModal.jsx
import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import { XIcon } from './Icons';

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err,  setErr]  = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register, googleLogin } = useAuth();

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // ─── Real Google OAuth ───
  const handleGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setBusy(true); setErr('');
      try {
        // Get user info from Google using access token
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const userInfo = await userInfoRes.json();

        // Send to our backend — creates or finds account automatically
        const res = await authApi.googleLogin(userInfo.sub, userInfo.email, userInfo.name, userInfo.picture);
        authApi.saveSession(res);
        await googleLogin(userInfo.sub, userInfo.email, userInfo.name, userInfo.picture);
        onClose();
      } catch (e) { setErr(e.message); }
      finally { setBusy(false); }
    },
    onError: () => setErr('Google sign-in was cancelled or failed'),
    flow: 'implicit',
  });

  const submit = async () => {
    setErr(''); setBusy(true);
    try {
      if (mode === 'register') {
        if (!form.name || !form.email || !form.password) { setErr('All fields required.'); return; }
        await register(form.name, form.email, form.password);
      } else {
        if (!form.email || !form.password) { setErr('Email and password required.'); return; }
        await login(form.email, form.password);
      }
      onClose();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const inp = { width:'100%', padding:'10px 13px', borderRadius:10, border:'1px solid rgba(255,255,255,.1)', background:'rgba(255,255,255,.05)', color:'#fff', fontSize:13, outline:'none', boxSizing:'border-box', marginBottom:10 };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.87)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(8px)' }} onClick={onClose}>
      <div style={{ background:'linear-gradient(145deg,#0f0f1a,#1a1a2e)', border:'1px solid rgba(225,29,72,.3)', borderRadius:22, padding:'36px 30px', width:400, maxWidth:'93vw', boxShadow:'0 0 60px rgba(225,29,72,.18)', animation:'slideUp .3s ease', position:'relative' }} onClick={e => e.stopPropagation()}>

        <button onClick={onClose} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'#555', cursor:'pointer' }}><XIcon /></button>

        {/* Header */}
         <div style={{ textAlign:'center', marginBottom:24 }}>
          <img src="/logo.png" alt="VG ANIME" style={{ width:64, height:64, objectFit:'contain', marginBottom:6 }} />
          <h2 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:20, margin:0 }}>
            {mode === 'login' ? 'Welcome Back' : 'Join VG ANIME'}
          </h2>
          <p style={{ color:'#555', fontSize:11, marginTop:4 }}>
            {mode === 'login' ? 'Sign in to continue watching' : 'Create your free account'}
          </p>
        </div>

        {/* Google Button */}
        <button
          onClick={() => handleGoogle()}
          disabled={busy}
          style={{ width:'100%', padding:'11px', borderRadius:12, border:'1px solid rgba(255,255,255,.15)', background:'#fff', color:'#1f1f1f', cursor:busy?'not-allowed':'pointer', fontSize:14, fontWeight:600, display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:18, boxShadow:'0 2px 8px rgba(0,0,0,.3)', transition:'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background='#f0f0f0'}
          onMouseLeave={e => e.currentTarget.style.background='#fff'}
        >
          {/* Real Google logo SVG */}
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          {busy ? 'Signing in…' : 'Continue with Google'}
        </button>

        {/* Divider */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
          <div style={{ flex:1, height:1, background:'rgba(255,255,255,.07)' }} />
          <span style={{ color:'#333', fontSize:11 }}>or {mode === 'login' ? 'sign in' : 'sign up'} with email</span>
          <div style={{ flex:1, height:1, background:'rgba(255,255,255,.07)' }} />
        </div>

        {/* Email form */}
        {mode === 'register' && (
          <input placeholder="Your Name" value={form.name} onChange={e => f('name', e.target.value)} style={inp} />
        )}
        <input placeholder="Email address" value={form.email} onChange={e => f('email', e.target.value)} style={inp} />
        <input type="password" placeholder="Password" value={form.password} onChange={e => f('password', e.target.value)} style={inp}
          onKeyDown={e => e.key === 'Enter' && submit()} />

        {err && (
          <div style={{ background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.3)', borderRadius:9, padding:'8px 12px', marginBottom:10 }}>
            <p style={{ color:'#f87171', fontSize:12, margin:0 }}>⚠ {err}</p>
          </div>
        )}

        <button onClick={submit} disabled={busy}
          style={{ width:'100%', padding:'11px', borderRadius:11, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:busy?'not-allowed':'pointer', fontSize:14, fontWeight:700, opacity:busy?.7:1, marginBottom:14, boxShadow:'0 3px 14px rgba(225,29,72,.4)' }}>
          {busy ? 'Please wait…' : mode === 'login' ? '→ Sign In' : '→ Create Account'}
        </button>

        <p style={{ textAlign:'center', color:'#555', fontSize:12 }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have one? '}
          <span style={{ color:'#e11d48', cursor:'pointer', fontWeight:700 }}
            onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setErr(''); }}>
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </span>
        </p>

        <p style={{ textAlign:'center', color:'#2a2a3a', fontSize:10, marginTop:10 }}>
          Admin: admin@aniverse.com / admin123
        </p>
      </div>
    </div>
  );
}