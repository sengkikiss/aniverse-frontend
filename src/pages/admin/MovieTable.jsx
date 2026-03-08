// src/pages/admin/MovieTable.jsx
import { useState } from 'react';
import { moviesApi } from '../../api';
import MovieForm from '../../components/MovieForm';
import EpisodeManager from './EpisodeManager';
import { EditIcon, TrashIcon, PlusIcon, SearchIcon, StarIcon } from '../../components/Icons';

function ConfirmDialog({ title, onConfirm, onCancel }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.82)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(6px)' }} onClick={onCancel}>
      <div style={{ background:'#0f0f1e', border:'1px solid rgba(239,68,68,.4)', borderRadius:18, padding:'32px 28px', maxWidth:340, width:'90vw', textAlign:'center', animation:'slideUp .25s ease' }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize:38, marginBottom:10 }}>🗑️</div>
        <h3 style={{ color:'#fff', fontFamily:"'Cinzel',serif", fontSize:16, margin:'0 0 8px' }}>Delete Series?</h3>
        <p style={{ color:'#888', fontSize:13, lineHeight:1.6, margin:'0 0 22px' }}>"{title}" will be permanently removed.</p>
        <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
          <button onClick={onCancel} style={{ padding:'9px 20px', borderRadius:10, border:'1px solid rgba(255,255,255,.12)', background:'rgba(255,255,255,.06)', color:'#ccc', cursor:'pointer', fontSize:13 }}>Cancel</button>
          <button onClick={onConfirm} style={{ padding:'9px 20px', borderRadius:10, border:'1px solid rgba(239,68,68,.3)', background:'rgba(239,68,68,.12)', color:'#f87171', cursor:'pointer', fontSize:13, fontWeight:700 }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function MovieTable({ movies, setMovies, notify }) {
  const [q,          setQ]          = useState('');
  const [showForm,   setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmId,  setConfirmId]  = useState(null);
  const [manageEps,  setManageEps]  = useState(null); // movie object

  const rows = movies.filter(m =>
    m.title.toLowerCase().includes(q.toLowerCase()) || m.type.includes(q.toLowerCase())
  );

  const handleSave = async (data) => {
    try {
      if (editTarget) {
        const updated = await moviesApi.update(data.id, data);
        setMovies(p => p.map(m => m.id === updated.id ? updated : m));
        notify('Series updated!');
      } else {
        const created = await moviesApi.create(data);
        setMovies(p => [created, ...p]);
        notify('New series added!');
      }
      setShowForm(false); setEditTarget(null);
    } catch (e) { notify(e.message, 'error'); }
  };

  const handleDelete = async (id) => {
    try {
      await moviesApi.delete(id);
      setMovies(p => p.filter(m => m.id !== id));
      setConfirmId(null);
      notify('Series deleted.', 'error');
    } catch (e) { notify(e.message, 'error'); }
  };

  const colStyle = { color:'#444', fontSize:10, fontWeight:800, textTransform:'uppercase', letterSpacing:.7 };
  const cols = '2.4fr 90px 100px 60px 60px 60px 160px';

  return (
    <>
      {/* Toolbar */}
      <div style={{ display:'flex', gap:10, marginBottom:18, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, maxWidth:340 }}>
          <div style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#555' }}><SearchIcon /></div>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search series…"
            style={{ width:'100%', padding:'9px 12px 9px 32px', borderRadius:10, border:'1px solid rgba(255,255,255,.1)', background:'rgba(255,255,255,.05)', color:'#fff', fontSize:13, outline:'none' }} />
        </div>
        <button onClick={() => { setEditTarget(null); setShowForm(true); }}
          style={{ padding:'9px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700, display:'flex', alignItems:'center', gap:6, boxShadow:'0 3px 14px rgba(225,29,72,.4)' }}>
          <PlusIcon /> Add New Series
        </button>
      </div>

      {/* Table */}
      <div style={{ background:'linear-gradient(145deg,#09091a,#0f0f1e)', border:'1px solid rgba(255,255,255,.06)', borderRadius:18, overflow:'hidden' }}>
        <div style={{ display:'grid', gridTemplateColumns:cols, gap:10, padding:'11px 18px', background:'rgba(255,255,255,.03)', borderBottom:'1px solid rgba(255,255,255,.06)' }}>
          {['Title','Type','Status','S','EP','⭐','Actions'].map(h => (
            <span key={h} style={colStyle}>{h}</span>
          ))}
        </div>

        {rows.length === 0 && (
          <div style={{ textAlign:'center', padding:'44px', color:'#333' }}>
            <div style={{ fontSize:34, marginBottom:10 }}>🎬</div>
            <p>No series found</p>
          </div>
        )}

        {rows.map((m, i) => (
          <div key={m.id}
            style={{ display:'grid', gridTemplateColumns:cols, gap:10, padding:'12px 18px', borderBottom: i < rows.length-1 ? '1px solid rgba(255,255,255,.04)' : 'none', alignItems:'center', transition:'background .15s' }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.02)'}
            onMouseLeave={e => e.currentTarget.style.background='transparent'}
          >
            <div style={{ display:'flex', alignItems:'center', gap:11 }}>
              <img src={m.cover} alt="" style={{ width:33, height:46, objectFit:'cover', borderRadius:6, flexShrink:0, border:'1px solid rgba(255,255,255,.07)' }} onError={e => e.target.style.display='none'} />
              <div>
                <div style={{ color:'#e2e8f0', fontSize:13, fontWeight:600 }}>{m.title}</div>
                <div style={{ color:'#444', fontSize:10 }}>{m.year} · {m.video_url ? '🎬 Has video' : '⚠ No video'}</div>
              </div>
            </div>
            <span style={{ background:m.type==='anime'?'rgba(225,29,72,.15)':'rgba(124,58,237,.15)', color:m.type==='anime'?'#fb7185':'#c4b5fd', fontSize:10, fontWeight:800, padding:'3px 9px', borderRadius:20, textTransform:'uppercase', display:'inline-block', textAlign:'center' }}>
              {m.type}
            </span>
            <span style={{ fontSize:11, fontWeight:600, color:m.status==='Ongoing'?'#4ade80':m.status==='Completed'?'#60a5fa':'#fbbf24' }}>
              {m.status==='Ongoing'?'● ':'○ '}{m.status}
            </span>
            <span style={{ color:'#aaa', fontSize:13 }}>{m.seasons}</span>
            <span style={{ color:'#aaa', fontSize:13 }}>{m.episodes}</span>
            <span style={{ color:'#f59e0b', fontSize:12, display:'flex', alignItems:'center', gap:3 }}><StarIcon />{m.rating}</span>

            {/* Action buttons */}
            <div style={{ display:'flex', gap:4 }}>
              {/* Episodes button */}
              <button onClick={() => setManageEps(m)} title="Manage Episodes"
                style={{ padding:'5px 8px', borderRadius:8, border:'1px solid rgba(124,58,237,.3)', background:'rgba(124,58,237,.12)', color:'#a78bfa', cursor:'pointer', fontSize:10, fontWeight:700 }}>
                📺 EPs
              </button>
              <button onClick={() => { setEditTarget(m); setShowForm(true); }} title="Edit"
                style={{ padding:'5px 8px', borderRadius:8, border:'1px solid rgba(96,165,250,.3)', background:'rgba(96,165,250,.1)', color:'#60a5fa', cursor:'pointer', display:'flex', alignItems:'center' }}>
                <EditIcon />
              </button>
              <button onClick={() => setConfirmId(m.id)} title="Delete"
                style={{ padding:'5px 8px', borderRadius:8, border:'1px solid rgba(239,68,68,.3)', background:'rgba(239,68,68,.1)', color:'#f87171', cursor:'pointer', display:'flex', alignItems:'center' }}>
                <TrashIcon />
              </button>
            </div>
          </div>
        ))}
      </div>
      <p style={{ color:'#333', fontSize:11, marginTop:8, textAlign:'right' }}>Showing {rows.length} / {movies.length}</p>

      {showForm   && <MovieForm initial={editTarget} onSave={handleSave} onClose={() => { setShowForm(false); setEditTarget(null); }} />}
      {confirmId  && <ConfirmDialog title={movies.find(m => m.id === confirmId)?.title} onConfirm={() => handleDelete(confirmId)} onCancel={() => setConfirmId(null)} />}
      {manageEps  && <EpisodeManager movie={manageEps} onClose={() => setManageEps(null)} />}
    </>
  );
}