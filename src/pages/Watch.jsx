// src/pages/Watch.jsx
import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { moviesApi, userApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { StarIcon, HeartIcon, PlusIcon } from '../components/Icons';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function fetchSeasons(movieId) {
  const res = await fetch(`${BASE}/episodes/movie/${movieId}`);
  if (!res.ok) return { seasons: [] };
  return res.json();
}

// ─── Video Player ───
function VideoPlayer({ src, title }) {
  const videoRef   = useRef(null);
  const hideTimer  = useRef(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted,    setMuted]    = useState(false);
  const [volume,   setVolume]   = useState(1);
  const [showCtrl, setShowCtrl] = useState(true);

  useEffect(() => { setPlaying(false); setProgress(0); }, [src]);

  const togglePlay = () => { const v = videoRef.current; if (!v) return; playing ? v.pause() : v.play(); };
  const seek = (e) => { const v = videoRef.current; if (!v) return; const r = e.currentTarget.getBoundingClientRect(); v.currentTime = ((e.clientX - r.left) / r.width) * v.duration; };
  const fmt  = (s) => !s || isNaN(s) ? '0:00' : `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,'0')}`;
  const show = () => { setShowCtrl(true); clearTimeout(hideTimer.current); hideTimer.current = setTimeout(() => setShowCtrl(false), 3000); };

  return (
    <div id="vp" style={{ position:'relative', background:'#000', borderRadius:16, overflow:'hidden', aspectRatio:'16/9', cursor:showCtrl?'default':'none' }}
      onMouseMove={show} onMouseLeave={() => setShowCtrl(false)}>
      <video ref={videoRef} src={src} style={{ width:'100%', height:'100%', display:'block' }}
        onTimeUpdate={() => { const v=videoRef.current; if(v) setProgress((v.currentTime/v.duration)*100||0); }}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onClick={togglePlay}
      />
      {!playing && (
        <div onClick={togglePlay} style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', background:'rgba(0,0,0,.3)' }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'rgba(225,29,72,.9)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 30px rgba(225,29,72,.5)' }}>
            <svg viewBox="0 0 24 24" fill="white" width="26" height="26"><polygon points="5,3 19,12 5,21"/></svg>
          </div>
        </div>
      )}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(transparent,rgba(0,0,0,.9))', padding:'40px 14px 12px', opacity:showCtrl?1:0, transition:'opacity .25s', pointerEvents:showCtrl?'all':'none' }}>
        <div onClick={seek} style={{ height:4, background:'rgba(255,255,255,.2)', borderRadius:4, cursor:'pointer', marginBottom:10, position:'relative' }}>
          <div style={{ height:'100%', width:`${progress}%`, background:'#e11d48', borderRadius:4 }}/>
          <div style={{ position:'absolute', top:'50%', left:`${progress}%`, transform:'translate(-50%,-50%)', width:12, height:12, borderRadius:'50%', background:'#e11d48' }}/>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <button onClick={togglePlay} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', display:'flex' }}>
            {playing
              ? <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><polygon points="5,3 19,12 5,21"/></svg>}
          </button>
          <button onClick={() => { const v=videoRef.current; if(v){v.muted=!muted;setMuted(!muted);} }} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', display:'flex' }}>
            {muted ? <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="16"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                   : <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="16"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>}
          </button>
          <input type="range" min="0" max="1" step="0.05" value={muted?0:volume}
            onChange={e => { const v=parseFloat(e.target.value); setVolume(v); setMuted(v===0); if(videoRef.current) videoRef.current.volume=v; }}
            style={{ width:60, accentColor:'#e11d48', cursor:'pointer' }} />
          <span style={{ color:'#ccc', fontSize:11, marginLeft:2 }}>{fmt(videoRef.current?.currentTime)} / {fmt(duration)}</span>
          {title && <span style={{ color:'#888', fontSize:11, marginLeft:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:220 }}>{title}</span>}
          <button onClick={() => { const c=document.getElementById('vp'); document.fullscreenElement?document.exitFullscreen():c?.requestFullscreen(); }}
            style={{ marginLeft:'auto', background:'none', border:'none', color:'#fff', cursor:'pointer', display:'flex' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="16"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Watch() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const { user, toggleFavorite, toggleWatchlist } = useAuth();

  const [movie,       setMovie]       = useState(null);
  const [seasons,     setSeasons]     = useState([]);
  const [related,     setRelated]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [curEp,       setCurEp]       = useState(null);
  const [activeSeason,setActiveSeason]= useState(null);
  const [showPlayer,  setShowPlayer]  = useState(false);

  useEffect(() => {
    setLoading(true); setCurEp(null); setShowPlayer(false); setActiveSeason(null);
    Promise.all([moviesApi.get(id), fetchSeasons(id), moviesApi.list({ limit:200 })])
      .then(([m, { seasons:s }, rel]) => {
        setMovie(m);
        setSeasons(s || []);
        const sameType = rel.data.filter(r => r.id !== parseInt(id) && r.type === m.type);
        // shuffle and take 10
        for (let i = sameType.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [sameType[i], sameType[j]] = [sameType[j], sameType[i]];
        }
        setRelated(sameType.slice(0, 10));
      }).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const isFav = user?.favorites?.includes(parseInt(id));
  const isWL  = user?.watchlist?.includes(parseInt(id));

  const handleFav = async () => {
    if (!user) return; toggleFavorite(parseInt(id));
    try { isFav ? await userApi.removeFavorite(id) : await userApi.addFavorite(id); }
    catch { toggleFavorite(parseInt(id)); }
  };
  const handleWL = async () => {
    if (!user) return; toggleWatchlist(parseInt(id));
    try { isWL ? await userApi.removeWatchlist(id) : await userApi.addWatchlist(id); }
    catch { toggleWatchlist(parseInt(id)); }
  };

  const playEpisode = (ep) => { setCurEp(ep); setShowPlayer(true); window.scrollTo({ top:0, behavior:'smooth' }); };
  const tc = movie?.type==='anime' ? '#e11d48' : movie?.type==='donghua' ? '#7c3aed' : '#f97316';

  if (loading) return <div style={{ display:'flex', justifyContent:'center', paddingTop:120 }}><div className="spinner"/></div>;
  if (!movie)  return <div style={{ textAlign:'center', paddingTop:100, color:'#ef4444' }}>Movie not found. <button onClick={() => navigate('/')} style={{ background:'none', border:'none', color:'#a78bfa', cursor:'pointer', textDecoration:'underline' }}>Go home</button></div>;

  const videoSrc = curEp?.video_url || movie.video_url;

  return (
    <div style={{ maxWidth:1200, margin:'0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', color:'#555', cursor:'pointer', fontSize:13, marginBottom:16 }}>
        ← Back
      </button>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>

        {/* ── LEFT ── */}
        <div>
          {showPlayer && videoSrc ? (
            <div style={{ marginBottom:16 }}>
              <VideoPlayer src={videoSrc} title={curEp ? `S${seasons.find(s=>s.episodes?.find(e=>e.id===curEp.id))?.season_number} E${curEp.episode_number} — ${curEp.title}` : movie.title} />
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:10 }}>
                <span style={{ background:'rgba(225,29,72,.15)', color:'#e11d48', fontSize:11, fontWeight:800, padding:'3px 10px', borderRadius:20 }}>NOW PLAYING</span>
                {curEp && <span style={{ color:'#aaa', fontSize:13 }}>S{seasons.find(s=>s.episodes?.find(e=>e.id===curEp.id))?.season_number} E{curEp.episode_number} — {curEp.title}</span>}
                <button onClick={() => { setShowPlayer(false); setCurEp(null); }} style={{ marginLeft:'auto', background:'none', border:'none', color:'#555', cursor:'pointer', fontSize:11 }}>✕ Close player</button>
              </div>
            </div>
          ) : (
            <div style={{ position:'relative', borderRadius:16, overflow:'hidden', marginBottom:16, aspectRatio:'16/7', background:'#0a0a14' }}>
              <img src={movie.banner || movie.cover} alt={movie.title} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(.55)' }} />
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, rgba(0,0,0,.7) 30%, transparent)' }} />
              <div style={{ position:'absolute', bottom:0, left:0, padding:'20px 24px', display:'flex', gap:18, alignItems:'flex-end' }}>
                <img src={movie.cover} alt="" style={{ width:90, height:130, objectFit:'cover', borderRadius:10, border:'2px solid rgba(255,255,255,.15)', flexShrink:0 }} />
                <div>
                  <div style={{ display:'flex', gap:7, marginBottom:6, flexWrap:'wrap' }}>
                    <span style={{ background:tc, color:'#fff', fontSize:10, fontWeight:900, padding:'3px 10px', borderRadius:20, textTransform:'uppercase' }}>{movie.type}</span>
                    <span style={{ background:'rgba(245,158,11,.15)', color:'#f59e0b', fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20 }}>⭐ {movie.rating}</span>
                    <span style={{ color:movie.status==='Ongoing'?'#22c55e':'#60a5fa', background:movie.status==='Ongoing'?'rgba(34,197,94,.12)':'rgba(96,165,250,.12)', fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20 }}>{movie.status}</span>
                  </div>
                  <h1 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:'clamp(15px,2.5vw,26px)', margin:'0 0 4px' }}>{movie.title}</h1>
                  <p style={{ color:'#aaa', fontSize:11, margin:0 }}>{movie.year} · {movie.seasons} Season{movie.seasons>1?'s':''} · {movie.episodes} Eps</p>
                </div>
              </div>
            </div>
          )}

          <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
            {movie.video_url && seasons.every(s => !s.episodes?.length) && (
              <button onClick={() => setShowPlayer(true)}
                style={{ padding:'9px 20px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700, display:'flex', alignItems:'center', gap:7, boxShadow:'0 3px 14px rgba(225,29,72,.35)' }}>
                ▶ Play
              </button>
            )}
            {user && (
              <>
                <button onClick={handleFav} style={{ padding:'8px 14px', borderRadius:10, border:`1px solid ${isFav?'#e11d48':'rgba(255,255,255,.12)'}`, background:isFav?'rgba(225,29,72,.1)':'rgba(255,255,255,.06)', color:isFav?'#e11d48':'#aaa', cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontSize:12 }}>
                  <HeartIcon filled={isFav}/> {isFav?'Favorited':'Favorite'}
                </button>
                <button onClick={handleWL} style={{ padding:'8px 14px', borderRadius:10, border:`1px solid ${isWL?'#7c3aed':'rgba(255,255,255,.12)'}`, background:isWL?'rgba(124,58,237,.1)':'rgba(255,255,255,.06)', color:isWL?'#a78bfa':'#aaa', cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontSize:12 }}>
                  <PlusIcon/> {isWL?'In Watchlist':'Watchlist'}
                </button>
              </>
            )}
          </div>

          <p style={{ color:'#777', fontSize:13, lineHeight:1.75, marginBottom:24 }}>{movie.description}</p>

          <h3 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:15, marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
            📺 Seasons & Episodes
            {seasons.length > 0 && <span style={{ color:'#555', fontSize:11, fontWeight:400 }}>{seasons.length} season{seasons.length>1?'s':''}</span>}
          </h3>

          {seasons.length === 0 ? (
            <div style={{ textAlign:'center', padding:'32px', background:'rgba(255,255,255,.03)', border:'1px dashed rgba(255,255,255,.08)', borderRadius:14 }}>
              <p style={{ color:'#444', fontSize:13 }}>No episodes yet.</p>
            </div>
          ) : (
            <div>
              <div style={{ display:'flex', gap:6, marginBottom:16, overflowX:'auto', paddingBottom:4 }}>
                {seasons.map(s => (
                  <button key={s.id} onClick={() => setActiveSeason(activeSeason===s.id ? null : s.id)}
                    style={{ padding:'8px 18px', borderRadius:22, border:`1px solid ${activeSeason===s.id?'#e11d48':'rgba(255,255,255,.1)'}`, background:activeSeason===s.id?'rgba(225,29,72,.15)':'rgba(255,255,255,.04)', color:activeSeason===s.id?'#e11d48':'#aaa', cursor:'pointer', fontSize:12, fontWeight:700, whiteSpace:'nowrap', flexShrink:0, transition:'all .2s' }}>
                    Season {s.season_number}
                    <span style={{ marginLeft:6, color:activeSeason===s.id?'#e11d48aa':'#444', fontSize:10 }}>({s.episodes?.length||0})</span>
                  </button>
                ))}
              </div>

              {activeSeason && (() => {
                const season = seasons.find(s => s.id === activeSeason);
                if (!season) return null;
                if (!season.episodes?.length) return (
                  <div style={{ textAlign:'center', padding:'28px', color:'#444', fontSize:13 }}>No episodes in this season yet.</div>
                );
                return (
                  <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                    {season.episodes.map(ep => {
                      const isActive = curEp?.id === ep.id && showPlayer;
                      return (
                        <div key={ep.id} onClick={() => playEpisode(ep)}
                          style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 10px', borderRadius:10, cursor:'pointer', border:`1px solid ${isActive?'#e11d48':'rgba(255,255,255,.06)'}`, background:isActive?'rgba(225,29,72,.08)':'rgba(255,255,255,.02)', transition:'all .15s' }}
                          onMouseEnter={e => { if(!isActive){ e.currentTarget.style.background='rgba(255,255,255,.06)'; e.currentTarget.style.borderColor='rgba(255,255,255,.15)'; }}}
                          onMouseLeave={e => { if(!isActive){ e.currentTarget.style.background='rgba(255,255,255,.02)'; e.currentTarget.style.borderColor='rgba(255,255,255,.06)'; }}}
                        >
                          {/* Thumbnail */}
                          <div style={{ position:'relative', width:100, height:58, borderRadius:7, overflow:'hidden', flexShrink:0, background:'#111' }}>
                            {ep.thumbnail
                              ? <img src={ep.thumbnail} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                              : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}>
                                  <span style={{ color:'#333', fontFamily:"'Cinzel',serif", fontSize:16, fontWeight:900 }}>{ep.episode_number}</span>
                                </div>
                            }
                            {isActive && (
                              <div style={{ position:'absolute', inset:0, background:'rgba(225,29,72,.5)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                                <span style={{ fontSize:14 }}>▶</span>
                              </div>
                            )}
                            {ep.duration && <span style={{ position:'absolute', bottom:3, right:4, background:'rgba(0,0,0,.8)', color:'#ccc', fontSize:8, padding:'1px 5px', borderRadius:6 }}>{ep.duration}</span>}
                          </div>

                          {/* Info */}
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:2 }}>
                              <span style={{ color:isActive?'#e11d48':'#555', fontSize:10, fontWeight:800 }}>EP {ep.episode_number}</span>
                              {isActive && <span style={{ background:'#e11d48', color:'#fff', fontSize:8, fontWeight:900, padding:'1px 6px', borderRadius:10 }}>PLAYING</span>}
                            </div>
                            <p style={{ color:'#ddd', fontSize:12, fontWeight:600, margin:'0 0 2px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{ep.title}</p>
                            {ep.description && <p style={{ color:'#555', fontSize:10, margin:0, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{ep.description}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* ── RIGHT: Related ── */}
        <div style={{ position:'sticky', top:80, height:'calc(100vh - 100px)', display:'flex', flexDirection:'column' }}>
          <h3 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:14, marginBottom:14, flexShrink:0 }}>More Like This</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:8, overflowY:'auto', paddingRight:4, flex:1 }}>
            {related.map(r => (
              <Link key={r.id} to={`/watch/${r.id}`} style={{ display:'flex', gap:10, background:'rgba(255,255,255,.04)', borderRadius:11, overflow:'hidden', textDecoration:'none', border:'1px solid rgba(255,255,255,.06)', transition:'background .2s', flexShrink:0 }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.08)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.04)'}
              >
                <img src={r.cover} alt="" style={{ width:70, height:90, objectFit:'cover', flexShrink:0 }}/>
                <div style={{ padding:'10px 10px 10px 0', flex:1, minWidth:0 }}>
                  <p style={{ fontFamily:"'Cinzel',serif", color:'#e2e8f0', fontSize:11, margin:'0 0 3px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{r.title}</p>
                  <p style={{ color:'#555', fontSize:10, margin:'0 0 5px' }}>{r.year} · {r.episodes} Eps</p>
                  <span style={{ color:'#f59e0b', fontSize:10 }}>⭐ {r.rating}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}