import { useState } from 'react';
import DataTable from './DataTable'; import Modal, { Confirm } from './Modal';
import { useInventory } from '../context/InventoryContext';
// Generic list + add/edit/delete + details modal. fields: [{key,label,type?,required?,options?,full?}]
export default function CrudPage({ title, col, label, fields, columns, searchKeys, details, canDelete, filters }) {
  const inv = useInventory(); const rows = inv[col];
  const [edit, setEdit] = useState(null); const [view, setView] = useState(null); const [del, setDel] = useState(null); const [err, setErr] = useState({});
  const [flt, setFlt] = useState('');
  const submit = (e) => { e.preventDefault(); const er = {};
    fields.forEach(f => { if (f.required && !String(edit[f.key] ?? '').trim()) er[f.key] = `${f.label} is required.`; });
    if (edit.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(edit.email)) er.email = 'Enter a valid email.';
    setErr(er); if (Object.keys(er).length) return;
    if (rows.some(r => r.id !== edit.id && r.name?.toLowerCase() === edit.name?.toLowerCase())) return setErr({ name: 'This name already exists.' });
    inv.save(col, edit, label); inv.toast(`${label} saved`); setEdit(null); };
  const tryDelete = (r) => { const msg = canDelete?.(r, inv); if (msg) inv.toast(msg, 'err'); else setDel(r); };
  const shown = filters ? rows.filter(r => filters.test(r, flt)) : rows;
  return <>
    <div className="head"><h1>{title}</h1><button className="btn" onClick={() => { setErr({}); setEdit({}); }}>Add {label}</button></div>
    <DataTable columns={columns} rows={shown} searchKeys={searchKeys} empty={`No ${title.toLowerCase()} yet. Add your first ${label}.`}
      toolbar={filters && <select style={{ maxWidth: 200 }} value={flt} onChange={e => setFlt(e.target.value)}><option value="">{filters.all}</option>{filters.options(inv).map(o => <option key={o}>{o}</option>)}</select>}
      actions={r => <>{details && <button className="btn ghost sm" onClick={() => setView(r)}>View</button>}<button className="btn ghost sm" onClick={() => { setErr({}); setEdit(r); }}>Edit</button><button className="btn danger sm" onClick={() => tryDelete(r)}>Delete</button></>} />
    {edit && <Modal title={`${edit.id ? 'Edit' : 'Add'} ${label}`} onClose={() => setEdit(null)}><form onSubmit={submit}><div className="form-grid">
      {fields.map(f => <div className="field" key={f.key} style={f.full ? { gridColumn: '1/-1' } : null}><label>{f.label}{f.required && ' *'}</label>
        {f.options ? <select value={edit[f.key] ?? ''} onChange={e => setEdit({ ...edit, [f.key]: e.target.value })}><option value="">Select…</option>{f.options.map(o => <option key={o}>{o}</option>)}</select>
          : f.type === 'textarea' ? <textarea rows={3} value={edit[f.key] ?? ''} onChange={e => setEdit({ ...edit, [f.key]: e.target.value })} />
          : <input type={f.type || 'text'} value={edit[f.key] ?? ''} onChange={e => setEdit({ ...edit, [f.key]: e.target.value })} />}
        {err[f.key] && <div className="err">{err[f.key]}</div>}</div>)}</div>
      <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button><button className="btn">Save</button></div></form></Modal>}
    {view && <Modal title={view.name} onClose={() => setView(null)} wide>{details(view, inv)}</Modal>}
    {del && <Confirm text={`Delete ${label.toLowerCase()} "${del.name}"? Past transactions are kept.`} onNo={() => setDel(null)} onYes={() => { inv.remove(col, del.id, label); inv.toast(`${label} deleted`); setDel(null); }} />}</>;
}
