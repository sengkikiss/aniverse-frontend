// src/pages/Login.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';

export default function Login() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);

  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <AuthModal onClose={() => navigate('/')} />
    </div>
  );
}