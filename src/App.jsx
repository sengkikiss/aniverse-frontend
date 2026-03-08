// src/App.jsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar     from './components/Navbar';
import Browse     from './pages/Browse';
import Favorites  from './pages/Favorites';
import Watchlist  from './pages/Watchlist';
import Login      from './pages/Login';
import Watch      from './pages/Watch';
import AdminPanel from './pages/admin/AdminPanel';

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', justifyContent:'center', paddingTop:100 }}><div className="spinner" /></div>;
  if (!user || !isAdmin) return <Navigate to="/" replace />;
  return children;
}

function Layout() {
  const [search, setSearch] = useState('');
  return (
    <>
      <Navbar search={search} setSearch={setSearch} />
      <main style={{ maxWidth:1300, margin:'0 auto', padding:'28px clamp(12px, 3vw, 28px)' }}>
        <Routes>
          <Route path="/"           element={<Browse search={search} />} />
          <Route path="/watch/:id"  element={<Watch />} />
          <Route path="/favorites"  element={<Favorites />} />
          <Route path="/watchlist"  element={<Watchlist />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/admin"      element={<AdminRoute><AdminPanel /></AdminRoute>} />
          <Route path="*"           element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer style={{ borderTop:'1px solid rgba(255,255,255,.04)', padding:20, textAlign:'center', color:'#1e1e2e', fontSize:12, marginTop:56 }}>
        <span style={{ fontFamily:"'Cinzel',serif", color:'#e11d48', marginRight:6 }}>VG AniVerse</span>
        Your ultimate anime &amp; donghua streaming destination.
      </footer>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
}