// src/pages/Watchlist.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api';
import MovieGrid from '../components/MovieGrid';
import MovieModal from '../components/MovieModal';

export default function Watchlist() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [movies,   setMovies]  = useState([]);
  const [loading,  setLoading] = useState(true);
  const [selMovie, setSelMovie] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    userApi.getWatchlist()
      .then(setMovies)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  return (
    <>
      <h2 style={{ fontFamily: "'Cinzel',serif", fontSize: 18, marginBottom: 22, color: '#fff' }}>
         My Watchlist
      </h2>
      <MovieGrid
        movies={movies}
        loading={loading}
        onMovieClick={setSelMovie}
        emptyIcon=""
        emptyMsg="Your watchlist is empty. Add series to watch later!"
      />
      {selMovie && <MovieModal movie={selMovie} onClose={() => setSelMovie(null)} />}
    </>
  );
}