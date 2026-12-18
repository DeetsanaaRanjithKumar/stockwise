import { useState, useMemo } from 'react';
import SearchBar from './SearchBar';
// columns: [{key,label,render?,sortable?}]; searchKeys filters on those keys
export default function DataTable({ columns, rows, searchKeys = [], pageSize = 8, actions, toolbar, empty = 'Nothing here yet.' }) {
  const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [sort, setSort] = useState({ key: null, dir: 1 });
  const filtered = useMemo(() => {
    let r = rows; const s = q.trim().toLowerCase();
    if (s) r = r.filter(x => searchKeys.some(k => String(x[k] ?? '').toLowerCase().includes(s)));
    if (sort.key) r = [...r].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
    return r;
  }, [rows, q, sort, searchKeys]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize)); const cur = Math.min(page, pages);
  const view = filtered.slice((cur - 1) * pageSize, cur * pageSize);
  return <div className="card">
    <div className="row no-print" style={{ marginBottom: 12 }}>{searchKeys.length > 0 && <SearchBar value={q} onChange={v => { setQ(v); setPage(1); }} />}{toolbar}</div>
    {view.length === 0 ? <div className="empty">{empty}</div> : <div className="tw"><table><thead><tr>
      {columns.map(c => <th key={c.key} style={c.sortable ? { cursor: 'pointer' } : null} onClick={() => c.sortable && setSort(s => ({ key: c.key, dir: s.key === c.key ? -s.dir : 1 }))}>{c.label}{sort.key === c.key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</th>)}{actions && <th className="no-print">Actions</th>}</tr></thead>
      <tbody>{view.map((r, i) => <tr key={r.id || i}>{columns.map(c => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}{actions && <td className="no-print"><div className="row">{actions(r)}</div></td>}</tr>)}</tbody></table></div>}
    <div className="pager no-print"><span style={{ color: 'var(--muted)' }}>{filtered.length} record(s)</span>
      <button className="btn ghost sm" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>Prev</button><span>{cur} / {pages}</span>
      <button className="btn ghost sm" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>Next</button></div></div>;
}
