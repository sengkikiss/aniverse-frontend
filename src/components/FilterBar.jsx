// src/components/FilterBar.jsx
import { useGenres } from '../hooks/useMovies';

export default function FilterBar({ filters, setFilters }) {
  const genres = useGenres();
  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const pillBtn = (active) => ({
    padding: '6px 14px', borderRadius: 20, border: 'none', cursor: 'pointer',
    background: active ? '#e11d48' : 'rgba(255,255,255,.07)',
    color: active ? '#fff' : '#888', fontSize: 12, fontWeight: 700, transition: 'all .2s',
  });

  const sel = (active) => ({
    padding: '6px 12px', borderRadius: 20, border: '1px solid rgba(255,255,255,.1)',
    background: active ? 'rgba(225,29,72,.14)' : 'rgba(255,255,255,.05)',
    color: '#ccc', fontSize: 12, cursor: 'pointer', outline: 'none',
  });

  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap', alignItems: 'center' }}>
      {/* Type pills */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 1 }}>
        {[{ val: 'all', lbl: 'All' }, { val: 'anime', lbl: 'Anime' }, { val: 'donghua', lbl: 'Donghua' }].map(f => (
          <button key={f.val} onClick={() => set('type', f.val)} style={pillBtn(filters.type === f.val || (!filters.type && f.val === 'all'))}>
            {f.lbl}
          </button>
        ))}

        {/* Genre */}
        <select value={filters.genre || 'all'} onChange={e => set('genre', e.target.value)} style={sel(filters.genre && filters.genre !== 'all')}>
          <option value="all">All Genres</option>
          {genres.map(g => <option key={g} value={g}>{g}</option>)}
        </select>

        {/* Status */}
        <select value={filters.status || 'all'} onChange={e => set('status', e.target.value)} style={sel(filters.status && filters.status !== 'all')}>
          <option value="all">All Status</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
          <option value="Upcoming">Upcoming</option>
        </select>
      </div>

      {/* Sort */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color: '#3a3a4a', fontSize: 11 }}>Sort:</span>
        <select value={filters.sort || 'rating'} onChange={e => set('sort', e.target.value)} style={sel(false)}>
          <option value="rating">Rating</option>
          <option value="year">Newest</option>
          <option value="episodes">Episodes</option>
          <option value="title">Title</option>
        </select>
      </div>
    </div>
  );
}