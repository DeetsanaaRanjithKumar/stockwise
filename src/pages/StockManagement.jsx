import { useState } from 'react';
import DataTable from '../components/DataTable'; import Modal from '../components/Modal';
import { useInventory } from '../context/InventoryContext'; import { StatusBadge } from './Products';
const TYPES = { IN: 'Stock in', OUT: 'Stock out', ADJUST: 'Adjustment', TRANSFER: 'Transfer' };
export default function StockManagement() {
  const inv = useInventory(); const [form, setForm] = useState(null); const [tab, setTab] = useState('overview'); const [err, setErr] = useState('');
  const submit = (e) => { e.preventDefault(); if (!form.productId) return setErr('Choose a product.');
    if (form.qty === '' || isNaN(form.qty) || +form.qty < 0 || (form.type !== 'ADJUST' && +form.qty <= 0)) return setErr(form.type === 'ADJUST' ? 'Enter the counted quantity (0 or more).' : 'Quantity must be greater than 0.');
    if (form.type === 'TRANSFER' && (!form.location || !form.toLocation || form.location === form.toLocation)) return setErr('Enter two different locations.');
    if (inv.doMove({ ...form, qty: +form.qty })) { inv.toast(`${TYPES[form.type]} recorded`); setForm(null); setErr(''); } else setErr(''); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return <>
    <div className="head"><h1>Stock management</h1><div className="row">{Object.entries(TYPES).map(([t, l]) => <button key={t} className="btn" onClick={() => { setErr(''); setForm({ type: t, productId: '', qty: '', note: '', location: 'Main', toLocation: '' }); }}>{l}</button>)}</div></div>
    <div className="row" style={{ marginBottom: 12 }}>{['overview', 'history'].map(t => <button key={t} className={`btn ${tab === t ? '' : 'ghost'}`} onClick={() => setTab(t)}>{t === 'overview' ? 'Current stock' : 'Movement history'}</button>)}</div>
    {tab === 'overview' ? <DataTable rows={inv.products} searchKeys={['name', 'sku']} empty="No products yet." columns={[{ key: 'name', label: 'Product', sortable: true }, { key: 'sku', label: 'SKU' }, { key: 'qty', label: 'On hand', sortable: true, render: p => `${p.qty} ${p.unit}` }, { key: 'min', label: 'Minimum' }, { key: 's', label: 'Status', render: p => <StatusBadge p={p} /> }]} />
      : <DataTable rows={inv.stock} searchKeys={['productName', 'sku', 'ref', 'type']} empty="No stock movements recorded." columns={[{ key: 'date', label: 'Date', render: m => inv.fmtDate(m.date) }, { key: 'productName', label: 'Product' }, { key: 'type', label: 'Type', render: m => TYPES[m.type] }, { key: 'qty', label: 'Qty' }, { key: 'before', label: 'Before' }, { key: 'after', label: 'After' }, { key: 'ref', label: 'Reference' }, { key: 'note', label: 'Note' }]} />}
    {form && <Modal title={TYPES[form.type]} onClose={() => setForm(null)}><form onSubmit={submit}>{err && <div className="alert">{err}</div>}
      <div className="field"><label>Product</label><select value={form.productId} onChange={set('productId')}><option value="">Select…</option>{inv.products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.qty} {p.unit})</option>)}</select></div>
      <div className="field"><label>{form.type === 'ADJUST' ? 'Counted quantity (new total)' : 'Quantity'}</label><input type="number" value={form.qty} onChange={set('qty')} /></div>
      <div className="form-grid"><div className="field"><label>{form.type === 'TRANSFER' ? 'From location' : 'Location'}</label><input value={form.location} onChange={set('location')} /></div>
        {form.type === 'TRANSFER' && <div className="field"><label>To location</label><input value={form.toLocation} onChange={set('toLocation')} /></div>}</div>
      <div className="field"><label>Note</label><input value={form.note} onChange={set('note')} /></div>
      <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn">Save</button></div></form></Modal>}</>;
}
