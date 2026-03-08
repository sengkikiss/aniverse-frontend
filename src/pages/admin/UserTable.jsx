// src/pages/admin/UserTable.jsx
import { useState } from 'react';
import { adminApi } from '../../api';
import { UsersIcon } from '../../components/Icons';

export default function UserTable({ users, setUsers, notify }) {
  const [busy, setBusy] = useState(null);

  const changeRole = async (id, role) => {
    setBusy(id);
    try {
      await adminApi.changeRole(id, role);
      setUsers(p => p.map(u => u.id === id ? { ...u, role } : u));
      notify(`Role changed to ${role}`);
    } catch (e) { notify(e.message, 'error'); }
    finally { setBusy(null); }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    setBusy(id);
    try {
      await adminApi.deleteUser(id);
      setUsers(p => p.filter(u => u.id !== id));
      notify('User deleted.', 'error');
    } catch (e) { notify(e.message, 'error'); }
    finally { setBusy(null); }
  };

  return (
    <div style={{ background: 'linear-gradient(145deg,#09091a,#0f0f1e)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 18, overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <UsersIcon />
        <span style={{ color: '#888', fontSize: 13, fontWeight: 600 }}>Registered Users ({users.length})</span>
      </div>

      {users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '44px', color: '#333' }}>
          <div style={{ fontSize: 34, marginBottom: 10 }}>👥</div>
          <p>No registered users yet.</p>
        </div>
      )}

      {users.map((u, i) => (
        <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px', borderBottom: i < users.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none', flexWrap: 'wrap' }}>
          <img src={u.avatar} alt="" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600 }}>{u.name}</div>
            <div style={{ color: '#444', fontSize: 11 }}>{u.email} · {u.provider}</div>
          </div>
          <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#555' }}>
            <span>Favorites ({u.favoritesCount || 0})</span>
            <span>watchlist ({u.watchlistCount || 0})</span>
          </div>
          <span style={{
            background: u.role === 'admin' ? 'rgba(124,58,237,.15)' : 'rgba(34,197,94,.12)',
            color: u.role === 'admin' ? '#a78bfa' : '#4ade80',
            fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 20, letterSpacing: .5,
          }}>{u.role.toUpperCase()}</span>

          {/* Role toggle */}
          <button
            disabled={busy === u.id}
            onClick={() => changeRole(u.id, u.role === 'admin' ? 'user' : 'admin')}
            style={{ padding: '5px 11px', borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.06)', color: '#aaa', cursor: 'pointer', fontSize: 11 }}
          >
            {u.role === 'admin' ? '↓ Demote' : '↑ Make Admin'}
          </button>

          <button
            disabled={busy === u.id}
            onClick={() => deleteUser(u.id, u.name)}
            style={{ padding: '5px 11px', borderRadius: 8, border: '1px solid rgba(239,68,68,.3)', background: 'rgba(239,68,68,.1)', color: '#f87171', cursor: 'pointer', fontSize: 11 }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}