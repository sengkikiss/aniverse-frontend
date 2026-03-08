// src/components/MovieModal.jsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api';
import { XIcon, StarIcon, PlayIcon, HeartIcon, PlusIcon } from './Icons';

export default function MovieModal({ movie, onClose, onAuthRequired }) {
  const { user, toggleFavorite, toggleWatchlist } = useAuth();
  const navigate = useNavigate();
  if (!movie) return null;

  const isFav = user?.favorites?.includes(movie.id);
  const isWL  = user?.watchlist?.includes(movie.id);
  const tc    = movie.type === 'anime' ? '#e11d48' : movie.type === 'donghua' ? '#7c3aed' : '#f97316';

  const handleFav = async () => {
    if (!user) { onAuthRequired?.(); return; }
    toggleFavorite(movie.id);
    try { isFav ? await userApi.removeFavorite(movie.id) : await userApi.addFavorite(movie.id); }
    catch { toggleFavorite(movie.id); }
  };

  const handleWL = async () => {
    if (!user) { onAuthRequired?.(); return; }
    toggleWatchlist(movie.id);
    try { isWL ? await userApi.removeWatchlist(movie.id) : await userApi.addWatchlist(movie.id); }
    catch { toggleWatchlist(movie.id); }
  };

  const handleWatch = () => {
    onClose();
    navigate(`/watch/${movie.id}`);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.93)', zIndex:900, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(10px)', overflowY:'auto', padding:18 }} onClick={onClose}>
      <div style={{ background:'linear-gradient(145deg,#0a0a14,#111122)', border:'1px solid rgba(255,255,255,.08)', borderRadius:22, width:740, maxWidth:'96vw', boxShadow:'0 0 80px rgba(0,0,0,.8)', overflow:'hidden', animation:'slideUp .3s ease' }} onClick={e => e.stopPropagation()}>

        <div style={{ position:'relative', height:250, overflow:'hidden' }}>
          <img src={movie.banner || movie.cover} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(0.38)' }} />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom,transparent 40%,#0a0a14 100%)' }} />
          <button onClick={onClose} style={{ position:'absolute', top:13, right:13, background:'rgba(0,0,0,.65)', border:'none', borderRadius:'50%', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', cursor:'pointer' }}>
            <XIcon />
          </button>
          <span style={{ position:'absolute', bottom:16, left:24, background:tc, color:'#fff', fontSize:9, fontWeight:900, padding:'3px 10px', borderRadius:20, textTransform:'uppercase', letterSpacing:1 }}>
            {movie.type}
          </span>
        </div>

        <div style={{ padding:'0 24px 24px' }}>
          <div style={{ display:'flex', gap:16, alignItems:'flex-start', flexWrap:'wrap' }}>
            <img src={movie.cover} alt="" style={{ width:96, height:134, objectFit:'cover', borderRadius:11, marginTop:-38, border:'3px solid rgba(255,255,255,.1)', boxShadow:'0 8px 30px rgba(0,0,0,.5)', flexShrink:0 }} />
            <div style={{ flex:1, paddingTop:8 }}>
              <h2 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:20, margin:'0 0 7px' }}>{movie.title}</h2>
              <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:9 }}>
                <span style={{ color:'#f59e0b', display:'flex', alignItems:'center', gap:3, fontSize:12 }}><StarIcon /> {movie.rating}</span>
                <span style={{ color:'#aaa', fontSize:12 }}>{movie.year}</span>
                <span style={{ color:'#aaa', fontSize:12 }}>{movie.seasons} Season{movie.seasons>1?'s':''}</span>
                <span style={{ color:'#aaa', fontSize:12 }}>{movie.episodes} Eps</span>
                <span style={{ color: movie.status==='Ongoing' ? '#22c55e' : '#60a5fa', fontSize:11, fontWeight:600 }}>{movie.status}</span>
              </div>
              <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                {movie.genre?.map(g => (
                  <span key={g} style={{ background:'rgba(255,255,255,.07)', color:'#ccc', fontSize:11, padding:'3px 9px', borderRadius:20, border:'1px solid rgba(255,255,255,.09)' }}>{g}</span>
                ))}
              </div>
            </div>
          </div>

          <p style={{ color:'#999', lineHeight:1.7, fontSize:13, margin:'14px 0' }}>{movie.description}</p>

          <div style={{ display:'flex', gap:5, marginBottom:18, flexWrap:'wrap' }}>
            {movie.tags?.map(t => (
              <span key={t} style={{ background:'rgba(225,29,72,.1)', color:'#e11d48', fontSize:11, padding:'3px 9px', borderRadius:20, border:'1px solid rgba(225,29,72,.22)' }}>#{t}</span>
            ))}
          </div>

          <div style={{ display:'flex', gap:9, flexWrap:'wrap' }}>
            <button onClick={handleWatch} style={{ padding:'10px 22px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e11d48,#be123c)', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700, display:'flex', alignItems:'center', gap:7, boxShadow:'0 3px 14px rgba(225,29,72,.4)' }}>
              <PlayIcon /> Watch Now
            </button>
            <button onClick={handleFav} style={{ padding:'10px 16px', borderRadius:10, border:`1px solid ${isFav?'#e11d48':'rgba(255,255,255,.12)'}`, background: isFav?'rgba(225,29,72,.1)':'rgba(255,255,255,.06)', color: isFav?'#e11d48':'#aaa', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:6 }}>
              <HeartIcon filled={isFav} /> {isFav ? 'Favorited' : 'Favorite'}
            </button>
            <button onClick={handleWL} style={{ padding:'10px 16px', borderRadius:10, border:`1px solid ${isWL?'#7c3aed':'rgba(255,255,255,.12)'}`, background: isWL?'rgba(124,58,237,.1)':'rgba(255,255,255,.06)', color: isWL?'#a78bfa':'#aaa', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:6 }}>
              <PlusIcon /> {isWL ? 'In Watchlist' : 'Watchlist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}