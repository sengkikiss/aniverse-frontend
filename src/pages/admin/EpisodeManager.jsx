// src/pages/admin/EpisodeManager.jsx
import { useState, useEffect, useRef } from 'react';
import { storage } from '../../api';
import { XIcon, TrashIcon, EditIcon } from '../../components/Icons';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function apiFetch(path, opts = {}) {
  const token = storage.getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── Inline Video Upload + progress ───
function VideoUploadBox({ value, onChange }) {
  const [prog, setProg] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const fileRef = useRef();

  const upload = (file) => {
    if (!file) return;
    setBusy(true); setProg(0); setDone(false);
    const fd = new FormData();
    fd.append('video', file);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) setProg(Math.round(e.loaded / e.total * 100));
    };
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status === 200 || xhr.status === 201) {
        const url = JSON.parse(xhr.responseText).url;
        onChange(url);
        setDone(true);
      } else {
        alert('Upload failed');
      }
    };
    xhr.onerror = () => { setBusy(false); alert('Upload error'); };
    xhr.open('POST', `${BASE}/upload/video`);
    xhr.setRequestHeader('Authorization', `Bearer ${storage.getToken()}`);
    xhr.send(fd);
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#7c3aed'; }}
        onDragLeave={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,.3)'; }}
        onDrop={e => { e.preventDefault(); e.currentTarget.style.borderColor = 'rgba(124,58,237,.3)'; upload(e.dataTransfer.files[0]); }}
        style={{ border: '2px dashed rgba(124,58,237,.3)', borderRadius: 12, padding: '20px', textAlign: 'center', cursor: 'pointer', background: 'rgba(124,58,237,.04)', transition: 'border-color .2s' }}
      >
        {busy ? (
          <div>
            <p style={{ color: '#a78bfa', fontSize: 13, margin: '0 0 8px' }}>⏳ Uploading... {prog}%</p>
            <div style={{ height: 6, background: 'rgba(255,255,255,.08)', borderRadius: 6 }}>
              <div style={{ height: '100%', width: `${prog}%`, background: 'linear-gradient(90deg,#7c3aed,#a78bfa)', borderRadius: 6, transition: 'width .2s' }} />
            </div>
          </div>
        ) : done && value ? (
          <div>
            <p style={{ color: '#22c55e', fontSize: 13, margin: 0 }}>✅ Video uploaded!</p>
            <p style={{ color: '#555', fontSize: 10, margin: '4px 0 0', wordBreak: 'break-all' }}>{value.split('/').pop()}</p>
            <p style={{ color: '#a78bfa', fontSize: 10, margin: '6px 0 0' }}>Click to replace</p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 28, marginBottom: 6 }}>🎥</div>
            <p style={{ color: '#a78bfa', fontSize: 13, fontWeight: 700, margin: '0 0 3px' }}>Click or drag & drop video</p>
            <p style={{ color: '#555', fontSize: 11, margin: 0 }}>MP4, MKV, WebM · Max 4GB</p>
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }}
        onChange={e => upload(e.target.files[0])} />

      {/* OR paste URL */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.07)' }} />
        <span style={{ color: '#444', fontSize: 10 }}>OR PASTE URL</span>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.07)' }} />
      </div>
      <input
        value={value || ''}
        onChange={e => { onChange(e.target.value); setDone(false); }}
        placeholder="https://example.com/video.mp4"
        style={{ width: '100%', padding: '8px 12px', borderRadius: 9, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.05)', color: '#fff', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
      />
    </div>
  );
}

// ─── Inline Image Upload ───
function ImageUploadBox({ value, onChange }) {
  const [prog, setProg] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const fileRef = useRef();

  const upload = (file) => {
    if (!file) return;
    setBusy(true); setProg(0); setDone(false);
    const fd = new FormData();
    fd.append('image', file);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = e => { if (e.lengthComputable) setProg(Math.round(e.loaded / e.total * 100)); };
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status === 200 || xhr.status === 201) { onChange(JSON.parse(xhr.responseText).url); setDone(true); }
    };
    xhr.onerror = () => setBusy(false);
    xhr.open('POST', `${BASE}/upload/image`);
    xhr.setRequestHeader('Authorization', `Bearer ${storage.getToken()}`);
    xhr.send(fd);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 5 }}>
        <input value={value || ''} onChange={e => { onChange(e.target.value); setDone(false); }}
          placeholder="https://... or upload →"
          style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.05)', color: '#fff', fontSize: 12, outline: 'none' }} />
        <button type="button" onClick={() => fileRef.current?.click()}
          style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(225,29,72,.3)', background: 'rgba(225,29,72,.1)', color: '#fb7185', cursor: 'pointer', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
          {busy ? `${prog}%` : done ? '✓ Done' : '📁 Upload'}
        </button>
      </div>
      {value && !busy && (
        <img src={value} alt="" style={{ width: '100%', height: 52, objectFit: 'cover', borderRadius: 7, border: '1px solid rgba(255,255,255,.08)' }}
          onError={e => e.target.style.display = 'none'} />
      )}
      {busy && <div style={{ height: 3, background: 'rgba(255,255,255,.08)', borderRadius: 3, marginTop: 4 }}><div style={{ height: '100%', width: `${prog}%`, background: '#e11d48', borderRadius: 3 }} /></div>}
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => upload(e.target.files[0])} />
    </div>
  );
}


function AddEpForm({ seasonId, onSaved, onCancel, initial }) {
  const [form, setForm] = useState(initial ? {
    episodeNumber: initial.episode_number,
    title: initial.title,
    description: initial.description || '',
    duration: initial.duration || '',
    thumbnail: initial.thumbnail || '',
    videoUrl: initial.video_url || '',
  } : { episodeNumber: '', title: '', description: '', duration: '', thumbnail: '', videoUrl: '' });

  const [busy, setBusy] = useState(false);
  const s = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const inp = {
    width: '100%', padding: '9px 12px', borderRadius: 9,
    border: '1px solid rgba(255,255,255,.1)',
    background: 'rgba(255,255,255,.06)', color: '#fff', fontSize: 13,
    outline: 'none', boxSizing: 'border-box',
  };

  const submit = async () => {
    if (!form.episodeNumber || !form.title) return alert('Episode number and title are required');
    setBusy(true);
    try {
      if (initial?.id) {
        await apiFetch(`/episodes/${initial.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            episodeNumber: +form.episodeNumber, title: form.title,
            description: form.description, duration: form.duration,
            thumbnail: form.thumbnail, videoUrl: form.videoUrl,
          }),
        });
      } else {
        await apiFetch('/episodes', {
          method: 'POST',
          body: JSON.stringify({
            seasonId, episodeNumber: +form.episodeNumber, title: form.title,
            description: form.description, duration: form.duration,
            thumbnail: form.thumbnail, videoUrl: form.videoUrl,
          }),
        });
      }
      onSaved();
    } catch (e) { alert(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.25)', borderRadius: 14, padding: '18px', marginTop: 10 }}>
      <p style={{ color: '#a78bfa', fontSize: 12, fontWeight: 800, margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: .7 }}>
        {initial ? '✏️ Edit Episode' : '＋ New Episode'}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 110px', gap: 10, marginBottom: 10 }}>
        <div>
          <label style={{ color: '#666', fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Ep #</label>
          <input type="number" value={form.episodeNumber} onChange={e => s('episodeNumber', e.target.value)} style={inp} placeholder="1" />
        </div>
        <div>
          <label style={{ color: '#666', fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Title *</label>
          <input value={form.title} onChange={e => s('title', e.target.value)} style={inp} placeholder="Episode title..." />
        </div>
        <div>
          <label style={{ color: '#666', fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Duration</label>
          <input value={form.duration} onChange={e => s('duration', e.target.value)} style={inp} placeholder="24 min" />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        <div>
          <label style={{ color: '#666', fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Description</label>
          <input value={form.description} onChange={e => s('description', e.target.value)} style={inp} placeholder="Short description..." />
        </div>
        <div>
          <label style={{ color: '#666', fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Thumbnail</label>
          <ImageUploadBox value={form.thumbnail} onChange={v => s('thumbnail', v)} />
        </div>
      </div>

      {/* VIDEO UPLOAD */}
      <div style={{ marginBottom: 14 }}>
        <label style={{ color: '#a78bfa', fontSize: 10, fontWeight: 800, display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: .7 }}>🎬 Video File</label>
        <VideoUploadBox value={form.videoUrl} onChange={v => s('videoUrl', v)} />
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={onCancel} style={{ padding: '8px 16px', borderRadius: 9, border: '1px solid rgba(255,255,255,.12)', background: 'none', color: '#aaa', cursor: 'pointer', fontSize: 13 }}>
          Cancel
        </button>
        <button onClick={submit} disabled={busy}
          style={{ padding: '8px 20px', borderRadius: 9, border: 'none', background: busy ? '#555' : 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', cursor: busy ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
          {busy ? '⏳ Saving...' : initial ? '✓ Save Changes' : '✓ Add Episode'}
        </button>
      </div>
    </div>
  );
}

// ─── MAIN EpisodeManager ───
export default function EpisodeManager({ movie, onClose }) {
  const [seasons,      setSeasons]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [openSeason,   setOpenSeason]   = useState(null);
  const [addingEpTo,   setAddingEpTo]   = useState(null);  // seasonId
  const [editingEp,    setEditingEp]    = useState(null);  // episode object
  const [newSeasonNum, setNewSeasonNum] = useState('');
  const [newSeasonTtl, setNewSeasonTtl] = useState('');
  const [addingS,      setAddingS]      = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/episodes/movie/${movie.id}`);
      const s = data.seasons || [];
      setSeasons(s);
      if (s.length && !openSeason) setOpenSeason(s[0].id);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [movie.id]);

  const addSeason = async () => {
    if (!newSeasonNum) return;
    setAddingS(true);
    try {
      const ns = await apiFetch('/episodes/season', {
        method: 'POST',
        body: JSON.stringify({ movieId: movie.id, seasonNumber: +newSeasonNum, title: newSeasonTtl || `Season ${newSeasonNum}` }),
      });
      setNewSeasonNum(''); setNewSeasonTtl('');
      await load();
      setOpenSeason(ns.id);
    } catch (e) { alert(e.message); }
    finally { setAddingS(false); }
  };

  const deleteSeason = async (id) => {
    if (!window.confirm('Delete this season and ALL its episodes?')) return;
    await apiFetch(`/episodes/season/${id}`, { method: 'DELETE' });
    setOpenSeason(null);
    await load();
  };

  const deleteEp = async (id) => {
    if (!window.confirm('Delete this episode?')) return;
    await apiFetch(`/episodes/${id}`, { method: 'DELETE' });
    await load();
  };

  const inp = { padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.05)', color: '#fff', fontSize: 13, outline: 'none' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.93)', zIndex: 1800, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', backdropFilter: 'blur(10px)', overflowY: 'auto', padding: '20px 14px 40px' }}
      onClick={onClose}>
      <div style={{ background: 'linear-gradient(145deg,#09091a,#0f0f22)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 22, width: 760, maxWidth: '97vw', boxShadow: '0 0 60px rgba(124,58,237,.15)' }}
        onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src={movie.cover} alt="" style={{ width: 44, height: 62, borderRadius: 8, objectFit: 'cover', border: '1px solid rgba(255,255,255,.1)', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "'Cinzel',serif", color: '#a78bfa', fontSize: 16, margin: '0 0 3px' }}>Manage Episodes</h2>
            <p style={{ color: '#555', fontSize: 12, margin: 0 }}>{movie.title} · {seasons.length} season{seasons.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, color: '#aaa', cursor: 'pointer', padding: '6px 10px', fontSize: 14 }}>✕</button>
        </div>

        <div style={{ padding: '20px 22px' }}>

          {/* ── Add Season ── */}
          <div style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 14, padding: '14px 16px', marginBottom: 22 }}>
            <p style={{ color: '#666', fontSize: 11, fontWeight: 800, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: .7 }}>＋ Add Season</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input type="number" value={newSeasonNum} onChange={e => setNewSeasonNum(e.target.value)}
                placeholder="Season #" style={{ ...inp, width: 100 }} />
              <input value={newSeasonTtl} onChange={e => setNewSeasonTtl(e.target.value)}
                placeholder="Title (e.g. The Final Season)" style={{ ...inp, flex: 1, minWidth: 160 }} />
              <button onClick={addSeason} disabled={addingS || !newSeasonNum}
                style={{ padding: '8px 18px', borderRadius: 9, border: 'none', background: addingS || !newSeasonNum ? '#333' : 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', cursor: addingS || !newSeasonNum ? 'not-allowed' : 'pointer', fontWeight: 800, fontSize: 13 }}>
                {addingS ? '...' : '＋ Add'}
              </button>
            </div>
          </div>

          {/* ── Seasons ── */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : seasons.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#444' }}>
              <p style={{ fontSize: 32 }}>📺</p>
              <p>No seasons yet. Add one above!</p>
            </div>
          ) : seasons.map(season => (
            <div key={season.id} style={{ marginBottom: 14, border: '1px solid rgba(255,255,255,.07)', borderRadius: 16, overflow: 'hidden' }}>

              {/* Season header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', background: 'rgba(255,255,255,.03)', cursor: 'pointer' }}
                onClick={() => setOpenSeason(openSeason === season.id ? null : season.id)}>
                <span style={{ background: 'rgba(225,29,72,.15)', color: '#e11d48', fontSize: 11, fontWeight: 900, padding: '3px 11px', borderRadius: 20 }}>
                  S{season.season_number}
                </span>
                <span style={{ color: '#ddd', fontSize: 13, fontWeight: 700, flex: 1 }}>{season.title}</span>
                <span style={{ color: '#555', fontSize: 11 }}>{season.episodes?.length || 0} episodes</span>

                {/* Add episode button */}
                <button
                  onClick={e => { e.stopPropagation(); setAddingEpTo(addingEpTo === season.id ? null : season.id); setOpenSeason(season.id); setEditingEp(null); }}
                  style={{ padding: '5px 12px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>
                  ＋ Add Episode
                </button>
                <button onClick={e => { e.stopPropagation(); deleteSeason(season.id); }}
                  style={{ padding: '5px 9px', borderRadius: 8, border: '1px solid rgba(239,68,68,.3)', background: 'rgba(239,68,68,.1)', color: '#f87171', cursor: 'pointer', fontSize: 12, flexShrink: 0 }}>
                  🗑
                </button>
                <span style={{ color: '#555', fontSize: 16, transition: 'transform .2s', transform: openSeason === season.id ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>⌄</span>
              </div>

              {/* Add Episode inline form */}
              {addingEpTo === season.id && openSeason === season.id && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid rgba(124,58,237,.15)', background: 'rgba(124,58,237,.03)' }}>
                  <AddEpForm
                    seasonId={season.id}
                    onSaved={() => { setAddingEpTo(null); load(); }}
                    onCancel={() => setAddingEpTo(null)}
                  />
                </div>
              )}

              {/* Episodes list */}
              {openSeason === season.id && (
                <div style={{ borderTop: addingEpTo === season.id ? 'none' : '1px solid rgba(255,255,255,.05)' }}>
                  {season.episodes?.length === 0 && !addingEpTo && (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                      <p style={{ color: '#444', fontSize: 12, marginBottom: 10 }}>No episodes yet.</p>
                      <button onClick={() => setAddingEpTo(season.id)}
                        style={{ padding: '8px 18px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 12 }}>
                        ＋ Add First Episode
                      </button>
                    </div>
                  )}

                  {season.episodes?.map((ep, i) => (
                    <div key={ep.id}>
                      {/* Edit form inline */}
                      {editingEp?.id === ep.id ? (
                        <div style={{ padding: '0 16px 16px', background: 'rgba(96,165,250,.03)' }}>
                          <AddEpForm
                            seasonId={season.id}
                            initial={ep}
                            onSaved={() => { setEditingEp(null); load(); }}
                            onCancel={() => setEditingEp(null)}
                          />
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: i < season.episodes.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none', transition: 'background .15s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.02)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>

                          {/* Thumbnail */}
                          {ep.thumbnail
                            ? <img src={ep.thumbnail} alt="" style={{ width: 72, height: 42, borderRadius: 7, objectFit: 'cover', flexShrink: 0 }} />
                            : <div style={{ width: 72, height: 42, borderRadius: 7, background: 'rgba(255,255,255,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <span style={{ color: '#444', fontWeight: 800, fontSize: 14 }}>{ep.episode_number}</span>
                              </div>
                          }

                          {/* Info */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                              <span style={{ color: '#555', fontSize: 10, fontWeight: 700 }}>EP {ep.episode_number}</span>
                              {ep.video_url
                                ? <span style={{ color: '#22c55e', fontSize: 9, background: 'rgba(34,197,94,.1)', padding: '1px 7px', borderRadius: 10, fontWeight: 700 }}>HAS VIDEO</span>
                                : <span style={{ color: '#f59e0b', fontSize: 9, background: 'rgba(245,158,11,.1)', padding: '1px 7px', borderRadius: 10, fontWeight: 700 }}>NO VIDEO</span>
                              }
                            </div>
                            <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {ep.title}
                            </p>
                            {ep.duration && <span style={{ color: '#555', fontSize: 10 }}>⏱ {ep.duration}</span>}
                          </div>

                          {/* Actions */}
                          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                            <button onClick={() => { setEditingEp(ep); setAddingEpTo(null); }}
                              style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid rgba(96,165,250,.3)', background: 'rgba(96,165,250,.1)', color: '#60a5fa', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                              Edit
                            </button>
                            <button onClick={() => deleteEp(ep.id)}
                              style={{ padding: '5px 9px', borderRadius: 8, border: '1px solid rgba(239,68,68,.3)', background: 'rgba(239,68,68,.1)', color: '#f87171', cursor: 'pointer', fontSize: 12 }}>
                              🗑
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}