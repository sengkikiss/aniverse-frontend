// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, storage } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const token = storage.getToken();
    if (token) {
      authApi.me()
        .then(setUser)
        .catch(() => { storage.clear(); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password);
    authApi.saveSession(res);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await authApi.register(name, email, password);
    authApi.saveSession(res);
    setUser(res.user);
    return res.user;
  }, []);

  const googleLogin = useCallback(async (googleId, email, name, avatar) => {
    const res = await authApi.googleLogin(googleId, email, name, avatar);
    authApi.saveSession(res);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(storage.getRefresh()); } catch (_) {}
    authApi.clearSession();
    setUser(null);
  }, []);

  // Toggle favorite - optimistic update
  const toggleFavorite = useCallback((movieId) => {
    setUser(prev => {
      if (!prev) return prev;
      const favs = prev.favorites || [];
      return {
        ...prev,
        favorites: favs.includes(movieId)
          ? favs.filter(id => id !== movieId)
          : [...favs, movieId],
      };
    });
  }, []);

  // Toggle watchlist - optimistic update
  const toggleWatchlist = useCallback((movieId) => {
    setUser(prev => {
      if (!prev) return prev;
      const wl = prev.watchlist || [];
      return {
        ...prev,
        watchlist: wl.includes(movieId)
          ? wl.filter(id => id !== movieId)
          : [...wl, movieId],
      };
    });
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register, googleLogin, logout,
      toggleFavorite, toggleWatchlist,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);