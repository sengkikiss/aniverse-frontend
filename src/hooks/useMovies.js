// src/hooks/useMovies.js
import { useState, useEffect, useCallback } from 'react';
import { moviesApi } from '../api';

export function useMovies(params = {}) {
  const [movies,     setMovies]     = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const key = JSON.stringify(params);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await moviesApi.list(params);
      setMovies(res.data);
      setPagination(res.pagination);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line
  }, [key]);

  useEffect(() => { fetch(); }, [fetch]);

  return { movies, pagination, loading, error, refetch: fetch };
}

export function useMovie(id) {
  const [movie,   setMovie]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    moviesApi.get(id)
      .then(setMovie)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return { movie, loading, error };
}

export function useGenres() {
  const [genres, setGenres] = useState([]);
  useEffect(() => {
    moviesApi.genres().then(setGenres).catch(() => {});
  }, []);
  return genres;
}