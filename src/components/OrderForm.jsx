// import { useState } from 'react';
// import Modal from './Modal'; import { lineTotals } from '../utils/calculations'; import { useInventory } from '../context/InventoryContext';
// // Shared line-item editor for purchases (priceKey purchasePrice) and sales (price)
// export default function OrderForm({ title, partyLabel, parties, priceField, onSave, onClose, statusOptions, statusLabel, statusKey }) {
//   const inv = useInventory(); const today = new Date().toISOString().slice(0, 10);
//   const [o, setO] = useState({ partyId: '', date: today, items: [], discount: 0, tax: 0, [statusKey]: statusOptions[0] }); const [err, setErr] = useState('');
//   const t = lineTotals(o.items, o.discount, o.tax, 'price');
//   const addLine = () => setO({ ...o, items: [...o.items, { productId: '', qty: 1, price: 0 }] });
//   const setLine = (i, patch) => setO({ ...o, items: o.items.map((x, j) => j === i ? { ...x, ...patch } : x) });
//   const pick = (i, id) => { const p = inv.products.find(x => x.id === id); setLine(i, { productId: id, name: p?.name, price: p ? p[priceField] : 0 }); };
//   const submit = (e) => { e.preventDefault(); if (!o.partyId) return setErr(`Choose a ${partyLabel.toLowerCase()}.`); if (!o.items.length) return setErr('Add at least one product.');
//     for (const it of o.items) { if (!it.productId) return setErr('Select a product on every line.'); if (!(+it.qty > 0)) return setErr('Quantities must be greater than 0.'); if (+it.price < 0) return setErr('Prices cannot be negative.'); }
//     const r = onSave({ ...o, items: o.items.map(i => ({ ...i, qty: +i.qty, price: +i.price })) }); if (r) setErr(r); };
//   return <Modal title={title} onClose={onClose} wide><form onSubmit={submit}>{err && <div className="alert">{err}</div>}
//     <div className="form-grid"><div className="field"><label>{partyLabel}</label><select value={o.partyId} onChange={e => setO({ ...o, partyId: e.target.value })}><option value="">Select…</option>{parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
//       <div className="field"><label>Date</label><input type="date" value={o.date} onChange={e => setO({ ...o, date: e.target.value })} /></div>
//       <div className="field"><label>{statusLabel}</label><select value={o[statusKey]} onChange={e => setO({ ...o, [statusKey]: e.target.value })}>{statusOptions.map(s => <option key={s}>{s}</option>)}</select></div></div>
//     {o.items.map((it, i) => <div className="row" key={i} style={{ marginBottom: 8 }}>
//       <select style={{ flex: 3, minWidth: 160 }} value={it.productId} onChange={e => pick(i, e.target.value)}><option value="">Product…</option>{inv.products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.qty} in stock)</option>)}</select>
//       <input style={{ flex: 1, minWidth: 70 }} type="number" aria-label="Quantity" value={it.qty} onChange={e => setLine(i, { qty: e.target.value })} />
//       <input style={{ flex: 1, minWidth: 90 }} type="number" step="0.01" aria-label="Price" value={it.price} onChange={e => setLine(i, { price: e.target.value })} />
//       <button type="button" className="btn ghost sm" onClick={() => setO({ ...o, items: o.items.filter((_, j) => j !== i) })}>Remove</button></div>)}
//     <button type="button" className="btn ghost sm" onClick={addLine}>Add product line</button>
//     <div className="form-grid" style={{ marginTop: 14 }}><div className="field"><label>Discount %</label><input type="number" value={o.discount} onChange={e => setO({ ...o, discount: e.target.value })} /></div><div className="field"><label>Tax %</label><input type="number" value={o.tax} onChange={e => setO({ ...o, tax: e.target.value })} /></div></div>
//     <p style={{ textAlign: 'right' }}>Subtotal {inv.money(t.subtotal)} · Discount −{inv.money(t.discount)} · Tax {inv.money(t.tax)}<br /><b>Total {inv.money(t.total)}</b></p>
//     <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn">Save</button></div></form></Modal>;
// }


import { useState } from 'react';
import Modal from './Modal';
import { lineTotals } from '../utils/calculations';
import { useInventory } from '../context/InventoryContext';

// Limits: change these if your business needs larger values
const MAX_QTY = 100000;
const MAX_PRICE = 1000000;

// Shared line-item editor for purchases (priceField purchasePrice) and sales (price)
export default function OrderForm({ title, partyLabel, parties, priceField, onSave, onClose, statusOptions, statusLabel, statusKey }) {
  const inv = useInventory();
  const today = new Date().toISOString().slice(0, 10);
  const [o, setO] = useState({ partyId: '', date: today, items: [], discount: 0, tax: 0, [statusKey]: statusOptions[0] });
  const [err, setErr] = useState('');
  const t = lineTotals(o.items, o.discount, o.tax, 'price');

  const addLine = () => setO({ ...o, items: [...o.items, { productId: '', qty: 1, price: 0 }] });
  const setLine = (i, patch) => setO({ ...o, items: o.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const pick = (i, id) => {
    const p = inv.products.find(x => x.id === id);
    setLine(i, { productId: id, name: p?.name, price: p ? p[priceField] : 0 });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!o.partyId) return setErr(`Choose a ${partyLabel.toLowerCase()}.`);
    if (!o.items.length) return setErr('Add at least one product.');
    for (const it of o.items) {
      if (!it.productId) return setErr('Select a product on every line.');
      if (!(+it.qty > 0) || +it.qty > MAX_QTY) return setErr(`Quantity must be between 1 and ${MAX_QTY.toLocaleString()}.`);
      if (isNaN(it.price) || +it.price < 0 || +it.price > MAX_PRICE) return setErr(`Price must be between 0 and ${MAX_PRICE.toLocaleString()}.`);
    }
    if (isNaN(o.discount) || +o.discount < 0 || +o.discount > 100) return setErr('Discount must be between 0% and 100%.');
    if (isNaN(o.tax) || +o.tax < 0 || +o.tax > 100) return setErr('Tax must be between 0% and 100%.');
    if (t.total <= 0) return setErr('Order total must be greater than 0.');
    const r = onSave({ ...o, items: o.items.map(i => ({ ...i, qty: +i.qty, price: +i.price })) });
    if (r) setErr(r);
  };

  return (
    <Modal title={title} onClose={onClose} wide>
      <form onSubmit={submit}>
        {err && <div className="alert">{err}</div>}

        <div className="form-grid">
          <div className="field">
            <label>{partyLabel}</label>
            <select value={o.partyId} onChange={e => setO({ ...o, partyId: e.target.value })}>
              <option value="">Select…</option>
              {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Date</label>
            <input type="date" value={o.date} onChange={e => setO({ ...o, date: e.target.value })} />
          </div>
          <div className="field">
            <label>{statusLabel}</label>
            <select value={o[statusKey]} onChange={e => setO({ ...o, [statusKey]: e.target.value })}>
              {statusOptions.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {o.items.map((it, i) => (
          <div className="row" key={i} style={{ marginBottom: 8 }}>
            <select style={{ flex: 3, minWidth: 160 }} value={it.productId} onChange={e => pick(i, e.target.value)}>
              <option value="">Product…</option>
              {inv.products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.qty} in stock)</option>)}
            </select>
            <input style={{ flex: 1, minWidth: 70 }} type="number" min="1" max={MAX_QTY} aria-label="Quantity"
              value={it.qty} onChange={e => setLine(i, { qty: e.target.value })} />
            <input style={{ flex: 1, minWidth: 90 }} type="number" min="0" max={MAX_PRICE} step="0.01" aria-label="Price"
              value={it.price} onChange={e => setLine(i, { price: e.target.value })} />
            <button type="button" className="btn ghost sm" onClick={() => setO({ ...o, items: o.items.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn ghost sm" onClick={addLine}>Add product line</button>

        <div className="form-grid" style={{ marginTop: 14 }}>
          <div className="field">
            <label>Discount % (0 to 100)</label>
            <input type="number" min="0" max="100" value={o.discount} onChange={e => setO({ ...o, discount: e.target.value })} />
          </div>
          <div className="field">
            <label>Tax % (0 to 100)</label>
            <input type="number" min="0" max="100" value={o.tax} onChange={e => setO({ ...o, tax: e.target.value })} />
          </div>
        </div>

        <p style={{ textAlign: 'right' }}>
          Subtotal {inv.money(t.subtotal)} · Discount −{inv.money(t.discount)} · Tax {inv.money(t.tax)}<br />
          <b>Total {inv.money(t.total)}</b>
        </p>

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save</button>
        </div>
      </form>
    </Modal>
  );
}