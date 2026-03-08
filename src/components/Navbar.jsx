// src/components/Navbar.jsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SearchIcon, ShieldIcon, LogoutIcon, ChevDownIcon } from './Icons';

export default function Navbar({ search, setSearch }) {
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();
  const isActive  = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout(); setMenuOpen(false); setMobileMenu(false); navigate('/');
  };

  return (
    <nav style={{ position:'sticky', top:0, zIndex:100, background:'rgba(5,5,8,.95)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(255,255,255,.06)', padding:'0 18px' }}>
      <div style={{ maxWidth:1300, margin:'0 auto', display:'flex', alignItems:'center', gap:10, height:60 }}>

        {/* Logo */}
        <Link to="/" style={{ textDecoration:'none', display:'flex', alignItems:'center', gap:9, flexShrink:0 }}>
          <img src="/logo.png" alt="VG ANIME" style={{ width:38, height:38, borderRadius:10, objectFit:'contain' }} />
          <div style={{ display:'flex', flexDirection:'column', lineHeight:1.2 }}>
            <span style={{ fontFamily:"'Cinzel',serif", fontWeight:900, fontSize:16, background:'linear-gradient(135deg,#e11d48,#f97316)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', letterSpacing:1.5 }}>AniVerse</span>
            <span style={{ fontSize:7.5, color:'#e11d48', letterSpacing:3, textTransform:'uppercase', opacity:.55 }}>streaming</span>
          </div>
        </Link>

        {/* Desktop nav links */}
        <div style={{ display:'flex', gap:2, marginLeft:6 }} className="hide-mobile">
          {[{to:'/',label:'Browse'},{to:'/favorites',label:'Favorites',auth:true},{to:'/watchlist',label:'Watchlist',auth:true}]
            .filter(l => !l.auth || user).map(link => (
            <Link key={link.to} to={link.to} style={{ background:isActive(link.to)?'rgba(225,29,72,.14)':'transparent', border:'none', color:isActive(link.to)?'#e11d48':'#666', padding:'6px 12px', borderRadius:8, cursor:'pointer', fontSize:12, fontWeight:700, textDecoration:'none', transition:'all .2s' }}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Search */}
        <div style={{ marginLeft:'auto', position:'relative' }} className="hide-mobile">
          {showSearch ? (
            <div style={{ display:'flex', alignItems:'center', background:'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.15)', borderRadius:24, overflow:'hidden', animation:'slideInRight .25s ease' }}>
              <div style={{ padding:'0 10px 0 14px', color:'#666', display:'flex', alignItems:'center' }}><SearchIcon /></div>
              <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Escape' && setShowSearch(false)}
                placeholder="Search title, genre…"
                style={{ width:280, padding:'9px 4px', background:'transparent', border:'none', color:'#fff', fontSize:13, outline:'none' }} />
              <button onClick={() => { setShowSearch(false); setSearch(''); }}
                style={{ padding:'9px 14px', background:'none', border:'none', color:'#555', cursor:'pointer', fontSize:16 }}
                onMouseEnter={e => e.currentTarget.style.color='#e11d48'}
                onMouseLeave={e => e.currentTarget.style.color='#555'}>✕</button>
            </div>
          ) : (
            <button onClick={() => setShowSearch(true)}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 16px', borderRadius:24, border:'1px solid rgba(255,255,255,.1)', background:'rgba(255,255,255,.05)', color:'#888', cursor:'pointer', fontSize:12, fontWeight:600, transition:'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.1)'; e.currentTarget.style.color='#fff'; e.currentTarget.style.borderColor='rgba(255,255,255,.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.05)'; e.currentTarget.style.color='#888'; e.currentTarget.style.borderColor='rgba(255,255,255,.1)'; }}>
              <SearchIcon /><span>Search</span>
            </button>
          )}
        </div>

        {/* Mobile search toggle */}
        <button onClick={() => setShowSearch(s => !s)} className="show-mobile" style={{ background:'none', border:'none', color:'#666', cursor:'pointer', padding:6, marginLeft:'auto' }}>
          <SearchIcon />
        </button>

        {/* Auth */}
        <div style={{ flexShrink:0 }} className="hide-mobile">
          {!user ? (
            <Link to="/login" style={{ padding:'7px 16px', borderRadius:10, background:'linear-gradient(135deg,#e11d48,#be123c)', border:'none', color:'#fff', cursor:'pointer', fontSize:12, fontWeight:700, textDecoration:'none', boxShadow:'0 3px 14px rgba(225,29,72,.4)' }}>Sign In</Link>
          ) : (
            <div style={{ position:'relative' }}>
              <button onClick={() => setMenuOpen(o => !o)} style={{ display:'flex', alignItems:'center', gap:7, padding:'5px 10px', borderRadius:10, background:'rgba(255,255,255,.06)', border:'1px solid rgba(255,255,255,.1)', cursor:'pointer', color:'#fff' }}>
                <img src={user.avatar} alt="" style={{ width:28, height:28, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(255,255,255,.2)' }}
                  onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
                <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#e11d48,#7c3aed)', display:'none', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:'#fff', flexShrink:0 }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize:12, fontWeight:700 }}>{user.name.split(' ')[0]}</span>
                {isAdmin && <span style={{ background:'rgba(124,58,237,.25)', color:'#a78bfa', fontSize:9, fontWeight:900, padding:'2px 6px', borderRadius:7 }}>ADMIN</span>}
                <ChevDownIcon />
              </button>
              {menuOpen && (
                <div style={{ position:'absolute', right:0, top:'calc(100% + 7px)', background:'#0e0e1e', border:'1px solid rgba(255,255,255,.1)', borderRadius:13, padding:7, minWidth:185, boxShadow:'0 8px 32px rgba(0,0,0,.7)', zIndex:200 }}>
                  <div style={{ padding:'8px 11px 10px', borderBottom:'1px solid rgba(255,255,255,.07)', marginBottom:5, display:'flex', alignItems:'center', gap:9 }}>
                    <img src={user.avatar} alt="" style={{ width:36, height:36, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(255,255,255,.1)', flexShrink:0 }}
                      onError={e => e.target.style.display='none'} />
                    <div>
                      <p style={{ margin:0, fontWeight:700, fontSize:12 }}>{user.name}</p>
                      <p style={{ margin:'2px 0 0', fontSize:10, color:'#444' }}>{user.email}</p>
                    </div>
                  </div>
                  {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} style={{ display:'flex', alignItems:'center', gap:7, padding:'7px 11px', background:'rgba(124,58,237,.12)', borderRadius:8, color:'#a78bfa', fontSize:12, fontWeight:700, textDecoration:'none', marginBottom:4 }}><ShieldIcon /> Admin Panel</Link>}
                  {[{to:'/favorites',label:'Favorites'},{to:'/watchlist',label:'Watchlist'}].map(item => (
                    <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} style={{ display:'block', padding:'6px 11px', color:'#ccc', fontSize:12, textDecoration:'none', borderRadius:8 }}>{item.label}</Link>
                  ))}
                  <div style={{ borderTop:'1px solid rgba(255,255,255,.07)', marginTop:5, paddingTop:5 }}>
                    <button onClick={handleLogout} style={{ display:'flex', alignItems:'center', gap:7, width:'100%', padding:'6px 11px', background:'none', border:'none', color:'#e11d48', cursor:'pointer', borderRadius:8, fontSize:12 }}><LogoutIcon /> Sign Out</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMobileMenu(m => !m)} className="show-mobile" style={{ background:'none', border:'none', color:'#aaa', cursor:'pointer', padding:6, fontSize:20 }}>
          {mobileMenu ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile search bar */}
      {showSearch && (
        <div style={{ padding:'0 18px 10px' }} className="show-mobile">
          <div style={{ position:'relative' }}>
            <div style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#444' }}><SearchIcon /></div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" autoFocus
              style={{ width:'100%', padding:'9px 12px 9px 32px', borderRadius:10, border:'1px solid rgba(255,255,255,.08)', background:'rgba(255,255,255,.07)', color:'#fff', fontSize:13, outline:'none' }} />
          </div>
        </div>
      )}

      {/* Mobile menu dropdown */}
      {mobileMenu && (
        <div style={{ padding:'10px 18px 16px', borderTop:'1px solid rgba(255,255,255,.06)', display:'flex', flexDirection:'column', gap:4 }} className="show-mobile">
          {[{to:'/',label:'🏠 Browse'},{to:'/favorites',label:'Favorites',auth:true},{to:'/watchlist',label:'Watchlist',auth:true}]
            .filter(l => !l.auth || user).map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMobileMenu(false)}
              style={{ padding:'9px 12px', borderRadius:9, color:isActive(link.to)?'#e11d48':'#ccc', background:isActive(link.to)?'rgba(225,29,72,.1)':'transparent', fontSize:13, fontWeight:600, textDecoration:'none' }}>
              {link.label}
            </Link>
          ))}
          {user && isAdmin && (
            <Link to="/admin" onClick={() => setMobileMenu(false)} style={{ padding:'9px 12px', borderRadius:9, color:'#a78bfa', background:'rgba(124,58,237,.1)', fontSize:13, fontWeight:700, textDecoration:'none' }}>
              🛡 Admin Panel
            </Link>
          )}
          {!user
            ? <Link to="/login" onClick={() => setMobileMenu(false)} style={{ padding:'9px 12px', borderRadius:9, background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', fontSize:13, fontWeight:700, textDecoration:'none', textAlign:'center', marginTop:4 }}>Sign In</Link>
            : <button onClick={handleLogout} style={{ padding:'9px 12px', borderRadius:9, background:'none', border:'1px solid rgba(239,68,68,.3)', color:'#e11d48', fontSize:13, fontWeight:600, cursor:'pointer', textAlign:'left', marginTop:4 }}>Sign Out ({user.name})</button>
          }
        </div>
      )}

      <style>{`
        @media (min-width: 700px) { .hide-mobile { display: flex !important; } .show-mobile { display: none !important; } }
        @media (max-width: 699px) { .hide-mobile { display: none !important; } .show-mobile { display: flex !important; } }
      `}</style>
    </nav>
  );
}