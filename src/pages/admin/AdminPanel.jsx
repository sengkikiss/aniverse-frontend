// src/pages/admin/AdminPanel.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { moviesApi, adminApi } from '../../api';
import Toast from '../../components/Toast';
import MovieForm from '../../components/MovieForm';
import EpisodeManager from './EpisodeManager';
import UserTable from './UserTable';
import { useToast } from '../../hooks/useToast';
import { ShieldIcon, PlusIcon, EditIcon, TrashIcon, SearchIcon } from '../../components/Icons';

function ConfirmDialog({ title, onConfirm, onCancel }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.82)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(6px)' }} onClick={onCancel}>
      <div style={{ background:'#0f0f1e', border:'1px solid rgba(239,68,68,.4)', borderRadius:18, padding:'32px 28px', maxWidth:340, width:'90vw', textAlign:'center' }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize:38, marginBottom:10 }}>Delete</div>
        <h3 style={{ color:'#fff', fontFamily:"'Cinzel',serif", fontSize:16, margin:'0 0 8px' }}>Delete Series?</h3>
        <p style={{ color:'#888', fontSize:13, lineHeight:1.6, margin:'0 0 22px' }}>"{title}" will be permanently removed.</p>
        <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
          <button onClick={onCancel} style={{ padding:'9px 20px', borderRadius:10, border:'1px solid rgba(255,255,255,.12)', background:'rgba(255,255,255,.06)', color:'#ccc', cursor:'pointer', fontSize:13 }}>Cancel</button>
          <button onClick={onConfirm} style={{ padding:'9px 20px', borderRadius:10, border:'none', background:'#dc2626', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700 }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Movie Card in admin grid ───
function AdminMovieCard({ movie, onEdit, onDelete, onManageEps }) {
  const [hov, setHov] = useState(false);
  const tc = movie.type === 'anime' ? '#e11d48' : movie.type === 'donghua' ? '#7c3aed' : '#f97316';

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => onManageEps(movie)}
      style={{ position:'relative', borderRadius:14, overflow:'hidden', cursor:'pointer', border:`1px solid ${hov ? 'rgba(124,58,237,.5)' : 'rgba(255,255,255,.07)'}`, transition:'all .2s', transform: hov ? 'translateY(-3px)' : 'none', boxShadow: hov ? '0 12px 32px rgba(0,0,0,.5)' : 'none' }}
    >
      {/* Poster */}
      <div style={{ position:'relative', aspectRatio:'2/3', background:'#0a0a14' }}>
        <img src={movie.cover} alt={movie.title} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
          onError={e => e.target.style.display='none'} />

        {/* Hover overlay */}
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.75)', opacity:hov?1:0, transition:'opacity .2s', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8, padding:10 }}>
          <p style={{ color:'#a78bfa', fontSize:11, fontWeight:800, margin:0, textAlign:'center' }}>Manage Episodes</p>
          <div style={{ display:'flex', gap:6 }} onClick={e => e.stopPropagation()}>
            <button onClick={() => onEdit(movie)}
              style={{ padding:'6px 10px', borderRadius:8, border:'1px solid rgba(96,165,250,.4)', background:'rgba(96,165,250,.15)', color:'#60a5fa', cursor:'pointer', fontSize:11, fontWeight:700 }}>
              Edit
            </button>
            <button onClick={() => onDelete(movie)}
              style={{ padding:'6px 10px', borderRadius:8, border:'1px solid rgba(239,68,68,.4)', background:'rgba(239,68,68,.15)', color:'#f87171', cursor:'pointer', fontSize:11, fontWeight:700 }}>
              Delete
            </button>
          </div>
        </div>

        {/* Type badge */}
        <div style={{ position:'absolute', top:6, left:6, background:tc, color:'#fff', fontSize:9, fontWeight:900, padding:'2px 7px', borderRadius:20, textTransform:'uppercase', letterSpacing:.8 }}>
          {movie.type}
        </div>

        {/* Video indicator */}
        {movie.video_url && (
          <div style={{ position:'absolute', top:6, right:6, background:'rgba(0,0,0,.7)', color:'#22c55e', fontSize:9, padding:'2px 6px', borderRadius:20 }}></div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding:'9px 10px', background:'linear-gradient(145deg,#0d0d1e,#111128)' }}>
        <p style={{ fontFamily:"'Cinzel',serif", color:'#e2e8f0', fontSize:11, fontWeight:700, margin:'0 0 3px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{movie.title}</p>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ color:'#555', fontSize:10 }}>{movie.year} · S{movie.seasons}</span>
          <span style={{ color: movie.status==='Ongoing'?'#4ade80':'#60a5fa', fontSize:9, fontWeight:700 }}>
            {movie.status==='Ongoing'?'● ':'○ '}{movie.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab,        setTab]        = useState('movies');
  const [movies,     setMovies]     = useState([]);
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [q,          setQ]          = useState('');
  const [showForm,   setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [manageEps,  setManageEps]  = useState(null);
  const { toast, notify, dismiss }  = useToast();

  useEffect(() => {
    if (!user || !isAdmin) { navigate('/'); return; }
    Promise.all([moviesApi.list({ limit: 200 }), adminApi.getUsers()])
      .then(([mRes, uRes]) => { setMovies(mRes.data); setUsers(uRes); })
      .catch(e => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [user, isAdmin, navigate]);

  const filtered = movies.filter(m =>
    m.title.toLowerCase().includes(q.toLowerCase()) ||
    m.type.toLowerCase().includes(q.toLowerCase())
  );

  const handleSave = async (data) => {
    try {
      if (editTarget) {
        const updated = await moviesApi.update(data.id, data);
        setMovies(p => p.map(m => m.id === updated.id ? updated : m));
        notify('Series updated! ✓');
      } else {
        const created = await moviesApi.create(data);
        setMovies(p => [created, ...p]);
        notify('New series added! ✓');
      }
      setShowForm(false); setEditTarget(null);
    } catch(e) { notify(e.message, 'error'); }
  };

  const handleDelete = async (movie) => {
    try {
      await moviesApi.delete(movie.id);
      setMovies(p => p.filter(m => m.id !== movie.id));
      setConfirmDel(null);
      notify(`"${movie.title}" deleted.`, 'error');
    } catch(e) { notify(e.message, 'error'); }
  };

  const stats = [
    { v: movies.length,                                       lbl:'Total Series', ico:'', c:'#7c3aed' },
    { v: movies.filter(m => m.type==='anime').length,         lbl:'Anime',        ico:'', c:'#e11d48' },
    { v: movies.filter(m => m.type==='donghua').length,       lbl:'Donghua',      ico:'', c:'#f97316' },
    { v: movies.filter(m => m.status==='Ongoing').length,     lbl:'Ongoing',      ico:'', c:'#22c55e' },
    { v: users.length,                                        lbl:'Users',        ico:'', c:'#60a5fa' },
  ];

  if (loading) return <div style={{ display:'flex', justifyContent:'center', padding:'100px 0' }}><div className="spinner" /></div>;

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#7c3aed,#5b21b6)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <ShieldIcon />
          </div>
          <div>
            <h1 style={{ fontFamily:"'Cinzel',serif", color:'#a78bfa', fontSize:20, margin:0 }}>Admin Panel</h1>
            <p style={{ color:'#444', fontSize:11, margin:0 }}>Manage your AniVerse database</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.lbl} style={{ background:'linear-gradient(145deg,#0f0f1a,#141428)', border:`1px solid ${s.c}22`, borderRadius:14, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:24 }}>{s.ico}</span>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color:s.c, lineHeight:1 }}>{s.v}</div>
              <div style={{ color:'#555', fontSize:11, marginTop:2 }}>{s.lbl}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:3, marginBottom:20 }}>
        {[{k:'movies',l:'Series'},{k:'users',l:'Users'}].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{ background:tab===t.k?'rgba(124,58,237,.22)':'transparent', border:'none', color:tab===t.k?'#a78bfa':'#666', padding:'7px 18px', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:700 }}>
            {t.l}
          </button>
        ))}
      </div>

      {tab === 'movies' && (
        <div>
          {/* Toolbar */}
          <div style={{ display:'flex', gap:10, marginBottom:20, alignItems:'center', flexWrap:'wrap' }}>
            <div style={{ position:'relative', flex:1, maxWidth:320 }}>
              <div style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#555' }}><SearchIcon /></div>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search series…"
                style={{ width:'100%', padding:'9px 12px 9px 33px', borderRadius:10, border:'1px solid rgba(255,255,255,.1)', background:'rgba(255,255,255,.05)', color:'#fff', fontSize:13, outline:'none', boxSizing:'border-box' }} />
            </div>
            <span style={{ color:'#555', fontSize:12 }}>{filtered.length} series</span>
            <button onClick={() => { setEditTarget(null); setShowForm(true); }}
              style={{ marginLeft:'auto', padding:'9px 20px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:800, display:'flex', alignItems:'center', gap:7, boxShadow:'0 3px 14px rgba(225,29,72,.4)' }}>
              <PlusIcon /> Add New Series
            </button>
          </div>

          {/* Cards grid */}
          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px', color:'#333' }}>
              <div style={{ fontSize:40, marginBottom:10 }}></div>
              <p>No series found</p>
            </div>
          ) : (
            <div className="admin-card-grid">
              {filtered.map(m => (
                <AdminMovieCard
                  key={m.id}
                  movie={m}
                  onEdit={(mv) => { setEditTarget(mv); setShowForm(true); }}
                  onDelete={(mv) => setConfirmDel(mv)}
                  onManageEps={(mv) => setManageEps(mv)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'users' && <UserTable users={users} setUsers={setUsers} notify={notify} />}

      {/* Modals */}
      {showForm  && <MovieForm initial={editTarget} onSave={handleSave} onClose={() => { setShowForm(false); setEditTarget(null); }} />}
      {confirmDel && <ConfirmDialog title={confirmDel.title} onConfirm={() => handleDelete(confirmDel)} onCancel={() => setConfirmDel(null)} />}
      {manageEps && <EpisodeManager movie={manageEps} onClose={() => setManageEps(null)} onUpdated={(mv) => setMovies(p => p.map(m => m.id===mv.id?mv:m))} />}

      {toast && <Toast msg={toast.msg} type={toast.type} onDone={dismiss} />}
    </div>
  );
}