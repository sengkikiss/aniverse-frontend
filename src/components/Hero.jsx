// src/components/Hero.jsx
import { PlayIcon, StarIcon } from './Icons';

export default function Hero({ movie, onWatch }) {
  if (!movie) return null;
  const tc = movie.type === 'anime' ? '#e11d48' : '#7c3aed';

  return (
    <div style={{ position: 'relative', height: 420, overflow: 'hidden', borderRadius: 18, marginBottom: 32 }}>
      <img
        src={movie.banner || movie.cover} alt={movie.title}
        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35)' }}
      />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to right,rgba(0,0,0,.9) 0%,rgba(0,0,0,.3) 60%,transparent 100%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, padding: '0 44px',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
      }}>
        <div style={{ display: 'flex', gap: 7, marginBottom: 10 }}>
          <span style={{ background: tc, color: '#fff', fontSize: 10, fontWeight: 900, padding: '3px 10px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: 1 }}>
            {movie.type}
          </span>
          <span style={{ background: 'rgba(245,158,11,.18)', color: '#f59e0b', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid rgba(245,158,11,.3)', display: 'flex', alignItems: 'center', gap: 3 }}>
            <StarIcon /> {movie.rating}
          </span>
        </div>

        <h1 style={{ fontFamily: "'Cinzel',serif", color: '#fff', fontSize: 'clamp(24px,3.5vw,44px)', margin: '0 0 10px', lineHeight: 1.1, maxWidth: 500, textShadow: '0 2px 20px rgba(0,0,0,.5)' }}>
          {movie.title}
        </h1>

        <p style={{ color: '#bbb', fontSize: 13, maxWidth: 400, lineHeight: 1.7, margin: '0 0 18px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {movie.description}
        </p>

        <div style={{ display: 'flex', gap: 9 }}>
          <button onClick={() => onWatch(movie)} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#e11d48,#be123c)', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 3px 14px rgba(225,29,72,.4)' }}>
            <PlayIcon /> Watch Now
          </button>
          <button onClick={() => onWatch(movie)} style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.06)', color: '#fff', cursor: 'pointer', fontSize: 13 }}>
            More Info
          </button>
        </div>

        <p style={{ color: '#3a3a4a', fontSize: 11, marginTop: 12 }}>
          {movie.seasons} Seasons · {movie.episodes} Episodes · {movie.views} views
        </p>
      </div>
    </div>
  );
}