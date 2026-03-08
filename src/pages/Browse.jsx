// src/pages/Browse.jsx
import { useState } from 'react';
import Hero from '../components/Hero';
import FilterBar from '../components/FilterBar';
import MovieGrid from '../components/MovieGrid';
import MovieModal from '../components/MovieModal';
import Pagination from '../components/Pagination';
import AuthModal from '../components/AuthModal';
import { useMovies } from '../hooks/useMovies';
import { FireIcon } from '../components/Icons';

export default function Browse({ search }) {
  const [filters,   setFilters]   = useState({ type: 'all', genre: 'all', status: 'all', sort: 'rating' });
  const [page,      setPage]      = useState(1);
  const [selMovie,  setSelMovie]  = useState(null);
  const [showAuth,  setShowAuth]  = useState(false);

  const { movies, pagination, loading, error } = useMovies({
    q:      search,
    type:   filters.type,
    genre:  filters.genre,
    status: filters.status,
    sort:   filters.sort,
    page,
    limit:  20,
  });

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const sectionLabel = () => {
    if (search)              return `Results for "${search}"`;
    if (filters.type === 'anime')   return ' Anime Series';
    if (filters.type === 'donghua') return ' Donghua Series';
    return null; // shows default with FireIcon
  };

  return (
    <>
      {/* Hero — show only on unfiltered browse */}
      {!search && filters.type === 'all' && !loading && movies.length > 0 && (
        <Hero movie={movies[0]} onWatch={setSelMovie} />
      )}

      <FilterBar filters={filters} setFilters={handleFilterChange} />

      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontFamily: "'Cinzel',serif", fontSize: 16, margin: 0, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
          {sectionLabel() || <><FireIcon /> Trending Now</>}
        </h2>
        {pagination && (
          <span style={{ color: '#333', fontSize: 11 }}>{pagination.total} titles</span>
        )}
      </div>

      <MovieGrid
        movies={movies}
        loading={loading}
        error={error}
        onMovieClick={setSelMovie}
        onAuthRequired={() => setShowAuth(true)}
        emptyMsg="No series found. Try different filters."
      />

      <Pagination pagination={pagination} onPage={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />

      {selMovie && <MovieModal movie={selMovie} onClose={() => setSelMovie(null)} onAuthRequired={() => setShowAuth(true)} />}
      {showAuth  && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}