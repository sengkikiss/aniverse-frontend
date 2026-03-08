// src/components/MovieGrid.jsx
import MovieCard from './MovieCard';

export default function MovieGrid({ movies, loading, error, onMovieClick, onAuthRequired, emptyIcon = '', emptyMsg = 'No results found.' }) {
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
      <div className="spinner" />
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: '72px 20px', color: '#444' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
      <p style={{ fontSize: 14, color: '#ef4444' }}>{error}</p>
    </div>
  );

  if (!movies.length) return (
    <div style={{ textAlign: 'center', padding: '72px 20px', color: '#333' }}>
      <div style={{ fontSize: 44, marginBottom: 14 }}>{emptyIcon}</div>
      <p style={{ fontSize: 15 }}>{emptyMsg}</p>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 18 }}>
      {movies.map(m => (
        <MovieCard key={m.id} movie={m} onClick={onMovieClick} onAuthRequired={onAuthRequired} />
      ))}
    </div>
  );
}