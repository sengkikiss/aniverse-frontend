// src/components/Pagination.jsx
import { ChevLeftIcon, ChevRightIcon } from './Icons';

export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total } = pagination;

  const pages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(totalPages, page + 2); i++) {
    pages.push(i);
  }

  const btnStyle = (active) => ({
    width: 34, height: 34, borderRadius: 8, border: 'none',
    background: active ? '#e11d48' : 'rgba(255,255,255,.07)',
    color: active ? '#fff' : '#888', cursor: 'pointer',
    fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 32, flexWrap: 'wrap' }}>
      <button onClick={() => onPage(page - 1)} disabled={page === 1}
        style={{ ...btnStyle(false), opacity: page === 1 ? 0.3 : 1 }}>
        <ChevLeftIcon />
      </button>

      {pages[0] > 1 && <>
        <button onClick={() => onPage(1)} style={btnStyle(false)}>1</button>
        {pages[0] > 2 && <span style={{ color: '#444' }}>…</span>}
      </>}

      {pages.map(p => (
        <button key={p} onClick={() => onPage(p)} style={btnStyle(p === page)}>{p}</button>
      ))}

      {pages[pages.length - 1] < totalPages && <>
        {pages[pages.length - 1] < totalPages - 1 && <span style={{ color: '#444' }}>…</span>}
        <button onClick={() => onPage(totalPages)} style={btnStyle(false)}>{totalPages}</button>
      </>}

      <button onClick={() => onPage(page + 1)} disabled={page === totalPages}
        style={{ ...btnStyle(false), opacity: page === totalPages ? 0.3 : 1 }}>
        <ChevRightIcon />
      </button>

      <span style={{ color: '#444', fontSize: 11, marginLeft: 6 }}>{total} titles</span>
    </div>
  );
}