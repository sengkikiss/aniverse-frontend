// src/components/Toast.jsx
import { useEffect } from 'react';

export default function Toast({ msg, type = 'success', onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  const colors = { success: '#22c55e', error: '#ef4444', info: '#60a5fa' };
  const icons  = { success: '✓', error: '✕', info: 'ℹ' };

  return (
    <div style={{
      position: 'fixed', bottom: 26, right: 26, zIndex: 9999,
      background: '#12121f', border: `1px solid ${colors[type]}`,
      borderRadius: 12, padding: '12px 18px',
      display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: '0 4px 24px rgba(0,0,0,.6)',
      animation: 'slideUp .25s ease', minWidth: 230,
    }}>
      <span style={{ color: colors[type], fontSize: 16, fontWeight: 900 }}>{icons[type]}</span>
      <span style={{ color: '#e2e8f0', fontSize: 13 }}>{msg}</span>
    </div>
  );
}