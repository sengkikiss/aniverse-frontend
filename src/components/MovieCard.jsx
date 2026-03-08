// src/components/MovieCard.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StarIcon, PlayIcon, HeartIcon } from './Icons';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api';

export default function MovieCard({ movie, onClick, onAuthRequired }) {
  const [hov, setHov] = useState(false);
  const { user, toggleFavorite } = useAuth();
  const navigate = useNavigate();

  const isFav = user?.favorites?.includes(movie.id);
  const tc    = movie.type === 'anime' ? '#e11d48' : movie.type === 'donghua' ? '#7c3aed' : '#f97316';

  const handleFav = async (e) => {
    e.stopPropagation();
    if (!user) { onAuthRequired?.(); return; }
    toggleFavorite(movie.id);
    try { isFav ? await userApi.removeFavorite(movie.id) : await userApi.addFavorite(movie.id); }
    catch { toggleFavorite(movie.id); }
  };

  const handlePlay = (e) => {
    e.stopPropagation();
    navigate(`/watch/${movie.id}`);
  };

  return (
    <div
      style={{
        background:'linear-gradient(145deg,#0f0f1a,#141428)', borderRadius:15, overflow:'hidden',
        cursor:'pointer', border: hov ? '1px solid rgba(225,29,72,.4)' : '1px solid rgba(255,255,255,.06)',
        transition:'all .22s ease', transform: hov ? 'translateY(-4px)' : 'none',
        boxShadow: hov ? '0 12px 40px rgba(225,29,72,.14)' : '0 4px 18px rgba(0,0,0,.4)',
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => onClick(movie)}
    >
      <div style={{ position:'relative', paddingBottom:'140%' }}>
        <img src={movie.cover} alt={movie.title} style={{
          position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          transition:'transform .3s', transform: hov ? 'scale(1.05)' : 'scale(1)',
        }} />
        <div style={{
          position:'absolute', inset:0,
          background: hov
            ? 'linear-gradient(to top,rgba(0,0,0,.9) 0%,rgba(0,0,0,.2) 50%,transparent 100%)'
            : 'linear-gradient(to top,rgba(0,0,0,.7) 0%,transparent 60%)',
        }} />

        <span style={{ position:'absolute', top:8, left:8, background:tc, color:'#fff', fontSize:9, fontWeight:900, padding:'2px 8px', borderRadius:20, textTransform:'uppercase', letterSpacing:.7 }}>
          {movie.type}
        </span>
        <span style={{ position:'absolute', top:8, right:8, background:'rgba(0,0,0,.72)', color:'#f59e0b', fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:7, display:'flex', alignItems:'center', gap:2 }}>
          <StarIcon /> {movie.rating}
        </span>

        {user && (
          <button onClick={handleFav} style={{ position:'absolute', bottom:8, right:8, background:'rgba(0,0,0,.7)', border:'none', borderRadius:'50%', width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', color: isFav ? '#e11d48' : '#aaa', cursor:'pointer', opacity: hov ? 1 : 0, transition:'opacity .2s' }}>
            <HeartIcon filled={isFav} />
          </button>
        )}

        {hov && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
            <button onClick={handlePlay} style={{ width:46, height:46, borderRadius:'50%', background:'rgba(225,29,72,.9)', border:'none', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 0 20px rgba(225,29,72,.6)', color:'#fff' }}>
              <PlayIcon />
            </button>
          </div>
        )}
      </div>

      <div style={{ padding:'10px 12px 12px' }}>
        <h3 style={{ fontFamily:"'Cinzel',serif", color:'#fff', fontSize:12, margin:'0 0 4px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
          {movie.title}
        </h3>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ color:'#555', fontSize:10 }}>S{movie.seasons} · {movie.episodes} EP</span>
          <span style={{ color: movie.status==='Ongoing' ? '#22c55e' : movie.status==='Completed' ? '#60a5fa' : '#fbbf24', fontSize:9, fontWeight:700 }}>
            {movie.status}
          </span>
        </div>
      </div>
    </div>
  );
}