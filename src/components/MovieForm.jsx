// src/components/MovieForm.jsx
import { useState, useRef } from 'react';
import { FilmIcon, CheckIcon, XIcon } from './Icons';
import { storage } from '../api';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const BLANK = {
  title:'', type:'anime', genre:'', seasons:1, episodes:12,
  status:'Ongoing', year:new Date().getFullYear(),
  rating:8.0, views:'0', cover:'', banner:'', description:'', tags:'',
};

// ─── Image uploader hook ───
function useImageUploader() {
  const [prog, setProg] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const upload = (file) => new Promise((resolve) => {
    if (!file) return resolve(null);
    setBusy(true); setProg(0); setDone(false);
    const fd = new FormData();
    fd.append('image', file);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = e => { if (e.lengthComputable) setProg(Math.round(e.loaded / e.total * 100)); };
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status === 200 || xhr.status === 201) { setDone(true); resolve(JSON.parse(xhr.responseText).url); }
      else resolve(null);
    };
    xhr.onerror = () => { setBusy(false); resolve(null); };
    xhr.open('POST', `${BASE}/upload/image`);
    xhr.setRequestHeader('Authorization', `Bearer ${storage.getToken()}`);
    xhr.send(fd);
  });

  return { prog, busy, done, upload, reset: () => { setProg(0); setBusy(false); setDone(false); } };
}

// ─── Image upload field ───
function ImageField({ label, required, value, onChange }) {
  const uploader = useImageUploader();
  const fileRef  = useRef();
  const [mode, setMode] = useState('url');

  const handleFile = async (file) => {
    if (!file) return;
    const url = await uploader.upload(file);
    if (url) { onChange(url); setMode('done'); }
  };

  const inp = { width:'100%', padding:'9px 12px', borderRadius:9, border:'1px solid rgba(255,255,255,.1)', background:'rgba(255,255,255,.05)', color:'#fff', fontSize:13, outline:'none', boxSizing:'border-box' };

  return (
    <div style={{ gridColumn:'1 / -1' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
        <label style={{ color:'#666', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:.7 }}>{label}{required?' *':''}</label>
        <div style={{ display:'flex', gap:4 }}>
          {['url','upload'].map(m => (
            <button key={m} type="button" onClick={() => setMode(m)}
              style={{ padding:'3px 10px', borderRadius:6, border:'none', cursor:'pointer', fontSize:10, fontWeight:700,
                background: mode===m||mode==='done'&&m==='upload' ? 'rgba(225,29,72,.2)' : 'rgba(255,255,255,.06)',
                color: mode===m||mode==='done'&&m==='upload' ? '#fb7185' : '#555' }}>
              {m==='url' ? '🔗 URL' : '📁 Upload'}
            </button>
          ))}
        </div>
      </div>

      {mode === 'url' ? (
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <input value={value} onChange={e => onChange(e.target.value)} placeholder="https://example.com/image.jpg" style={{ ...inp, flex:1 }} />
          {value && <img src={value} alt="" style={{ width:40, height:40, borderRadius:7, objectFit:'cover', flexShrink:0 }} onError={e => e.target.style.display='none'} />}
        </div>
      ) : mode === 'upload' ? (
        <div>
          <div onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor='#e11d48'; }}
            onDragLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,.1)'; }}
            onDrop={e => { e.preventDefault(); e.currentTarget.style.borderColor='rgba(255,255,255,.1)'; handleFile(e.dataTransfer.files[0]); }}
            style={{ border:'2px dashed rgba(255,255,255,.1)', borderRadius:10, padding:'16px', textAlign:'center', cursor:'pointer' }}>
            <div style={{ fontSize:22, marginBottom:4 }}>🖼️</div>
            <p style={{ color:'#aaa', fontSize:12, margin:0 }}>{uploader.busy ? `Uploading ${uploader.prog}%...` : 'Click or drag image here'}</p>
            <p style={{ color:'#555', fontSize:10, margin:'2px 0 0' }}>JPG, PNG, WebP · max 20MB</p>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={e => handleFile(e.target.files[0])} />
          {uploader.busy && (
            <div style={{ height:4, background:'rgba(255,255,255,.08)', borderRadius:4, marginTop:6 }}>
              <div style={{ height:'100%', width:`${uploader.prog}%`, background:'#e11d48', borderRadius:4 }} />
            </div>
          )}
        </div>
      ) : (
        // done state
        <div style={{ display:'flex', gap:10, alignItems:'center', padding:'10px 12px', background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.25)', borderRadius:10 }}>
          <img src={value} alt="" style={{ width:44, height:44, borderRadius:7, objectFit:'cover' }} />
          <div style={{ flex:1 }}>
            <p style={{ color:'#22c55e', fontSize:12, fontWeight:700, margin:0 }}>✓ Image uploaded!</p>
            <p style={{ color:'#555', fontSize:10, margin:0, wordBreak:'break-all' }}>{value.split('/').pop()}</p>
          </div>
          <button onClick={() => { onChange(''); setMode('upload'); uploader.reset(); }} style={{ background:'none', border:'none', color:'#555', cursor:'pointer', fontSize:16 }}>×</button>
        </div>
      )}
    </div>
  );
}

export default function MovieForm({ initial, onSave, onClose }) {
  const [d, setD] = useState(initial
    ? { ...initial, genre: initial.genre.join(', '), tags: initial.tags.join(', ') }
    : BLANK);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);

  const s = (k, v) => setD(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!d.title.trim())       e.title       = 'Required';
    if (!d.description.trim()) e.description = 'Required';
    if (!d.cover.trim())       e.cover       = 'Required';
    if (isNaN(d.rating) || +d.rating < 0 || +d.rating > 10) e.rating = '0–10';
    return e;
  };

  const submit = async () => {
    const e = validate(); setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await onSave({
        ...d,
        genre:    d.genre.split(',').map(x => x.trim()).filter(Boolean),
        tags:     d.tags.split(',').map(x => x.trim()).filter(Boolean),
        seasons:  +d.seasons, episodes: +d.episodes,
        year:     +d.year,    rating:   +d.rating,
        banner:   d.banner || d.cover,
      });
    } finally { setBusy(false); }
  };

  const inp = (k) => ({
    width:'100%', padding:'9px 12px', borderRadius:9,
    border:`1px solid ${errs[k] ? '#ef4444' : 'rgba(255,255,255,.1)'}`,
    background:'rgba(255,255,255,.05)', color:'#fff', fontSize:13,
    outline:'none', boxSizing:'border-box',
  });

  const Field = ({ lbl, k, type='text', opts, span2 }) => (
    <div style={{ gridColumn: span2 ? '1 / -1' : 'auto' }}>
      <label style={{ display:'block', color:'#666', fontSize:10, marginBottom:4, textTransform:'uppercase', letterSpacing:.7, fontWeight:700 }}>{lbl}</label>
      {opts
        ? <select value={d[k]} onChange={e => s(k, e.target.value)} style={inp(k)}>
            {opts.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        : <input type={type} value={d[k]} onChange={e => s(k, e.target.value)} style={inp(k)} />
      }
      {errs[k] && <p style={{ color:'#ef4444', fontSize:10, margin:'3px 0 0' }}>{errs[k]}</p>}
    </div>
  );

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.9)', zIndex:1500, display:'flex', alignItems:'flex-start', justifyContent:'center', backdropFilter:'blur(8px)', overflowY:'auto', padding:'28px 14px' }} onClick={onClose}>
      <div style={{ background:'linear-gradient(145deg,#09091a,#0f0f22)', border:'1px solid rgba(124,58,237,.3)', borderRadius:22, width:660, maxWidth:'96vw', boxShadow:'0 0 80px rgba(124,58,237,.12)', animation:'slideUp .3s ease', marginBottom:40 }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding:'18px 24px', borderBottom:'1px solid rgba(255,255,255,.06)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:9, background:'rgba(124,58,237,.2)', border:'1px solid rgba(124,58,237,.4)', display:'flex', alignItems:'center', justifyContent:'center', color:'#a78bfa' }}><FilmIcon /></div>
            <div>
              <h2 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:15, margin:0 }}>{initial ? 'Edit Series' : 'Add New Series'}</h2>
              <p style={{ color:'#555', fontSize:11, margin:0 }}>{initial ? `Editing: ${initial.title}` : 'Videos are added via Episode Manager after saving'}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'#555', cursor:'pointer' }}><XIcon /></button>
        </div>

        {/* Body */}
        <div className="movie-form-grid">
          <Field lbl="Title *"             k="title"    span2 />
          <Field lbl="Type"                k="type"     opts={['anime','donghua','movie']} />
          <Field lbl="Status"              k="status"   opts={['Ongoing','Completed','Upcoming']} />
          <Field lbl="Genres (comma-sep)"  k="genre"    span2 />
          <Field lbl="Seasons"             k="seasons"  type="number" />
          <Field lbl="Episodes"            k="episodes" type="number" />
          <Field lbl="Year"                k="year"     type="number" />
          <Field lbl="Rating (0–10)"       k="rating"   type="number" />
          <Field lbl="Views (e.g. 12.3M)"  k="views" />
          <Field lbl="Tags (comma-sep)"    k="tags" />

          <ImageField label="Cover Image" required value={d.cover} onChange={v => s('cover', v)} />
          {errs.cover && <p style={{ gridColumn:'1/-1', color:'#ef4444', fontSize:11, margin:'-6px 0 0' }}>{errs.cover}</p>}

          <ImageField label="Banner Image (optional)" value={d.banner} onChange={v => s('banner', v)} />

          <div style={{ gridColumn:'1 / -1' }}>
            <label style={{ display:'block', color:'#666', fontSize:10, marginBottom:4, textTransform:'uppercase', letterSpacing:.7, fontWeight:700 }}>Description *</label>
            <textarea value={d.description} onChange={e => s('description', e.target.value)} rows={4}
              style={{ ...inp('description'), lineHeight:1.7 }} />
            {errs.description && <p style={{ color:'#ef4444', fontSize:10, margin:'3px 0 0' }}>{errs.description}</p>}
          </div>

          {/* Info tip */}
          <div style={{ gridColumn:'1 / -1', background:'rgba(124,58,237,.07)', border:'1px solid rgba(124,58,237,.2)', borderRadius:11, padding:'11px 14px', display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:18 }}>📺</span>
            <p style={{ color:'#a78bfa', fontSize:12, margin:0 }}>
              After saving, click the series card in the admin panel to <strong>add seasons & episodes with videos</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding:'14px 24px 20px', display:'flex', gap:10, justifyContent:'flex-end', borderTop:'1px solid rgba(255,255,255,.05)' }}>
          <button onClick={onClose} style={{ padding:'9px 18px', borderRadius:10, border:'1px solid rgba(255,255,255,.12)', background:'rgba(255,255,255,.06)', color:'#ccc', cursor:'pointer', fontSize:13 }}>Cancel</button>
          <button onClick={submit} disabled={busy}
            style={{ padding:'9px 22px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:busy?'not-allowed':'pointer', fontSize:13, fontWeight:700, display:'flex', alignItems:'center', gap:6, opacity:busy?.7:1 }}>
            <CheckIcon /> {busy ? 'Saving…' : initial ? 'Save Changes' : 'Add Series'}
          </button>
        </div>
      </div>
    </div>
  );
}