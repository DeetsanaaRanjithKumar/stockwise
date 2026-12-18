// import { useState, useMemo } from 'react';
// import { useSearchParams } from 'react-router-dom';
// import DataTable from '../components/DataTable'; import Modal, { Confirm } from '../components/Modal';
// import { useInventory } from '../context/InventoryContext';
// import { generateSKU } from '../utils/generateId'; import { stockStatus } from '../utils/calculations';
// import { required, nonNegative, MAX_IMAGE_BYTES } from '../utils/validation';
// const UNITS = ['pcs', 'kg', 'g', 'litre', 'ml', 'box', 'pack', 'dozen', 'metre'];
// export const StatusBadge = ({ p }) => { const s = stockStatus(p); return <span className={`badge ${s === 'in' ? 'ok' : s === 'low' ? 'warn' : 'bad'}`}>{s === 'in' ? 'In stock' : s === 'low' ? 'Low stock' : 'Out of stock'}</span>; };
// export default function Products() {
//   const inv = useInventory(); const [sp] = useSearchParams(); const { products, categories, suppliers } = inv;
//   const [edit, setEdit] = useState(null); const [view, setView] = useState(null); const [del, setDel] = useState(null); const [err, setErr] = useState({});
//   const [cat, setCat] = useState(''); const [st, setSt] = useState(''); const [sort, setSort] = useState('name');
//   const q = sp.get('q') || '';
//   const rows = useMemo(() => {
//     let r = products.filter(p => (!cat || p.category === cat) && (!st || stockStatus(p) === st) && (!q || [p.name, p.sku, p.barcode].some(v => String(v || '').toLowerCase().includes(q.toLowerCase()))));
//     return [...r].sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'price' ? a.price - b.price : a.qty - b.qty);
//   }, [products, cat, st, sort, q]);
//   const openNew = () => { setErr({}); setEdit({ sku: generateSKU('', products.map(p => p.sku)), unit: 'pcs', qty: 0, min: 5, purchasePrice: 0, price: 0 }); };
//   const onImage = (e) => { const f = e.target.files[0]; if (!f) return; if (!f.type.startsWith('image/')) return inv.toast('Choose an image file.', 'err');
//     if (f.size > MAX_IMAGE_BYTES) return inv.toast('Image must be under 200 KB.', 'err'); const r = new FileReader(); r.onload = () => setEdit(x => ({ ...x, image: r.result })); r.readAsDataURL(f); };
//   const submit = (e) => { e.preventDefault(); const er = {};
//     if (!required(edit.name)) er.name = 'Name is required.'; if (!required(edit.sku)) er.sku = 'SKU is required.';
//     else if (products.some(p => p.id !== edit.id && p.sku.toLowerCase() === edit.sku.toLowerCase())) er.sku = 'This SKU already exists.';
//     if (!required(edit.category)) er.category = 'Choose a category.';
//     ['purchasePrice', 'price', 'qty', 'min'].forEach(k => { if (!nonNegative(edit[k])) er[k] = 'Enter a number 0 or more.'; });
//     if (edit.mfg && edit.expiry && edit.expiry < edit.mfg) er.expiry = 'Expiry must be after manufacturing date.';
//     setErr(er); if (Object.keys(er).length) return;
//     const isNew = !edit.id; const rec = { ...edit, purchasePrice: +edit.purchasePrice, price: +edit.price, qty: isNew ? +edit.qty : products.find(p => p.id === edit.id).qty, min: +edit.min };
//     inv.save('products', rec, 'product'); inv.toast('Product saved'); setEdit(null); };
//   const F = (k, label, type = 'text', extra) => <div className="field"><label>{label}</label><input type={type} value={edit[k] ?? ''} onChange={e => setEdit({ ...edit, [k]: e.target.value })} {...extra} />{err[k] && <div className="err">{err[k]}</div>}</div>;
//   return <>
//     <div className="head"><h1>Products</h1><button className="btn" onClick={openNew}>Add product</button></div>
//     <DataTable rows={rows} searchKeys={[]} pageSize={8} empty="No products found. Add one or load demo data from Settings."
//       toolbar={<><select style={{ maxWidth: 170 }} value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>
//         <select style={{ maxWidth: 150 }} value={st} onChange={e => setSt(e.target.value)}><option value="">All stock</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
//         <select style={{ maxWidth: 150 }} value={sort} onChange={e => setSort(e.target.value)}><option value="name">Sort: Name</option><option value="price">Sort: Price</option><option value="qty">Sort: Quantity</option></select>{q && <span className="badge">Search: {q}</span>}</>}
//       columns={[{ key: 'image', label: '', render: p => p.image ? <img className="thumb" src={p.image} alt="" /> : <div className="thumb" /> }, { key: 'name', label: 'Product' }, { key: 'sku', label: 'SKU' }, { key: 'category', label: 'Category' },
//         { key: 'qty', label: 'Stock', render: p => `${p.qty} ${p.unit}` }, { key: 'price', label: 'Price', render: p => inv.money(p.price) }, { key: 's', label: 'Status', render: p => <StatusBadge p={p} /> }]}
//       actions={p => <><button className="btn ghost sm" onClick={() => setView(p)}>View</button><button className="btn ghost sm" onClick={() => { setErr({}); setEdit(p); }}>Edit</button><button className="btn danger sm" onClick={() => setDel(p)}>Delete</button></>} />
//     {edit && <Modal title={edit.id ? 'Edit product' : 'Add product'} onClose={() => setEdit(null)} wide><form onSubmit={submit}><div className="form-grid">
//       {F('name', 'Product name *')}{F('sku', 'SKU *')}{F('barcode', 'Barcode')}
//       <div className="field"><label>Category *</label><select value={edit.category || ''} onChange={e => setEdit({ ...edit, category: e.target.value })}><option value="">Select…</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>{err.category && <div className="err">{err.category}</div>}</div>
//       {F('brand', 'Brand')}{F('purchasePrice', 'Purchase price', 'number', { step: '0.01' })}{F('price', 'Selling price', 'number', { step: '0.01' })}
//       {!edit.id && F('qty', 'Initial stock', 'number')}{F('min', 'Minimum stock level', 'number')}
//       <div className="field"><label>Unit</label><select value={edit.unit} onChange={e => setEdit({ ...edit, unit: e.target.value })}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></div>
//       <div className="field"><label>Supplier</label><select value={edit.supplierId || ''} onChange={e => setEdit({ ...edit, supplierId: e.target.value })}><option value="">None</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
//       {F('mfg', 'Manufacturing date', 'date')}{F('expiry', 'Expiry date', 'date')}
//       <div className="field"><label>Image (max 200 KB)</label><input type="file" accept="image/*" onChange={onImage} />{edit.image && <img className="thumb" style={{ marginTop: 6, width: 72, height: 72 }} src={edit.image} alt="Preview" />}</div></div>
//       <div className="field"><label>Description</label><textarea rows={2} value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })} /></div>
//       <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button><button className="btn">Save product</button></div></form></Modal>}
//     {view && <Modal title={view.name} onClose={() => setView(null)}>{view.image && <img src={view.image} alt="" style={{ maxWidth: 160, borderRadius: 8 }} />}
//       {[['SKU', view.sku], ['Barcode', view.barcode], ['Category', view.category], ['Brand', view.brand], ['Stock', `${view.qty} ${view.unit} (min ${view.min})`], ['Purchase price', inv.money(view.purchasePrice)], ['Selling price', inv.money(view.price)], ['Supplier', suppliers.find(s => s.id === view.supplierId)?.name], ['Manufactured', inv.fmtDate(view.mfg)], ['Expires', inv.fmtDate(view.expiry)], ['Description', view.description]].map(([k, v]) => <div className="list-item" key={k}><span style={{ color: 'var(--muted)' }}>{k}</span><span>{v || '—'}</span></div>)}</Modal>}
//     {del && <Confirm text={`Delete "${del.name}"? Its past movements and orders stay in your history.`} onNo={() => setDel(null)} onYes={() => { inv.deleteProduct(del.id); inv.toast('Product deleted'); setDel(null); }} />}</>;
// }


import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import DataTable from '../components/DataTable'; import Modal, { Confirm } from '../components/Modal';
import ProductImage from '../components/ProductImage';
import { useInventory } from '../context/InventoryContext';
import { generateSKU } from '../utils/generateId'; import { stockStatus } from '../utils/calculations';
import { required, nonNegative } from '../utils/validation';
const UNITS = ['pcs', 'kg', 'g', 'litre', 'ml', 'box', 'pack', 'dozen', 'metre'];

// Accepts only http:// or https:// URLs
const isHttpUrl = (v) => { try { const u = new URL(v); return (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname; } catch { return false; } };
// Records saved before this change may hold an uploaded image (data URL). They still display normally.
const isLegacyImage = (v) => typeof v === 'string' && v.startsWith('data:image/');

export const StatusBadge = ({ p }) => { const s = stockStatus(p); return <span className={`badge ${s === 'in' ? 'ok' : s === 'low' ? 'warn' : 'bad'}`}>{s === 'in' ? 'In stock' : s === 'low' ? 'Low stock' : 'Out of stock'}</span>; };

export default function Products() {
  const inv = useInventory(); const [sp] = useSearchParams(); const { products, categories, suppliers } = inv;
  const [edit, setEdit] = useState(null); const [view, setView] = useState(null); const [del, setDel] = useState(null); const [err, setErr] = useState({});
  const [imgStatus, setImgStatus] = useState(null);   // 'ok' | 'error' | null for the live preview
  const [cat, setCat] = useState(''); const [st, setSt] = useState(''); const [sort, setSort] = useState('name');
  const q = sp.get('q') || '';
  const rows = useMemo(() => {
    let r = products.filter(p => (!cat || p.category === cat) && (!st || stockStatus(p) === st) && (!q || [p.name, p.sku, p.barcode].some(v => String(v || '').toLowerCase().includes(q.toLowerCase()))));
    return [...r].sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'price' ? a.price - b.price : a.qty - b.qty);
  }, [products, cat, st, sort, q]);

  const openForm = (p) => { setErr({}); setImgStatus(null); setEdit(p); };
  const openNew = () => openForm({ sku: generateSKU('', products.map(p => p.sku)), unit: 'pcs', qty: 0, min: 5, purchasePrice: 0, price: 0, image: '' });

  const setImage = (v) => { setImgStatus(null); setErr(e => ({ ...e, image: undefined })); setEdit(x => ({ ...x, image: v.trim() })); };
  const imageUrl = edit?.image || '';
  const legacy = isLegacyImage(imageUrl);
  const urlValid = imageUrl && !legacy && isHttpUrl(imageUrl);

  const submit = (e) => { e.preventDefault(); const er = {};
    if (!required(edit.name)) er.name = 'Name is required.'; if (!required(edit.sku)) er.sku = 'SKU is required.';
    else if (products.some(p => p.id !== edit.id && p.sku.toLowerCase() === edit.sku.toLowerCase())) er.sku = 'This SKU already exists.';
    if (!required(edit.category)) er.category = 'Choose a category.';
    ['purchasePrice', 'price', 'qty', 'min'].forEach(k => { if (!nonNegative(edit[k])) er[k] = 'Enter a number 0 or more.'; });
    if (edit.mfg && edit.expiry && edit.expiry < edit.mfg) er.expiry = 'Expiry must be after manufacturing date.';
    if (imageUrl && !legacy && !isHttpUrl(imageUrl)) er.image = 'Enter a valid image URL starting with http:// or https://';
    setErr(er); if (Object.keys(er).length) return;
    const isNew = !edit.id; const rec = { ...edit, image: imageUrl, purchasePrice: +edit.purchasePrice, price: +edit.price, qty: isNew ? +edit.qty : products.find(p => p.id === edit.id).qty, min: +edit.min };
    inv.save('products', rec, 'product'); inv.toast('Product saved'); setEdit(null); };

  const F = (k, label, type = 'text', extra) => <div className="field"><label>{label}</label><input type={type} value={edit[k] ?? ''} onChange={e => setEdit({ ...edit, [k]: e.target.value })} {...extra} />{err[k] && <div className="err">{err[k]}</div>}</div>;

  return <>
    <div className="head"><h1>Products</h1><button className="btn" onClick={openNew}>Add product</button></div>
    <DataTable rows={rows} searchKeys={[]} pageSize={8} empty="No products found. Add one or load demo data from Settings."
      toolbar={<><select style={{ maxWidth: 170 }} value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>
        <select style={{ maxWidth: 150 }} value={st} onChange={e => setSt(e.target.value)}><option value="">All stock</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
        <select style={{ maxWidth: 150 }} value={sort} onChange={e => setSort(e.target.value)}><option value="name">Sort: Name</option><option value="price">Sort: Price</option><option value="qty">Sort: Quantity</option></select>{q && <span className="badge">Search: {q}</span>}</>}
      columns={[{ key: 'image', label: '', render: p => <ProductImage src={p.image} alt={p.name} size="sm" /> }, { key: 'name', label: 'Product' }, { key: 'sku', label: 'SKU' }, { key: 'category', label: 'Category' },
        { key: 'qty', label: 'Stock', render: p => `${p.qty} ${p.unit}` }, { key: 'price', label: 'Price', render: p => inv.money(p.price) }, { key: 's', label: 'Status', render: p => <StatusBadge p={p} /> }]}
      actions={p => <><button className="btn ghost sm" onClick={() => setView(p)}>View</button><button className="btn ghost sm" onClick={() => openForm(p)}>Edit</button><button className="btn danger sm" onClick={() => setDel(p)}>Delete</button></>} />

    {edit && <Modal title={edit.id ? 'Edit product' : 'Add product'} onClose={() => setEdit(null)} wide><form onSubmit={submit}><div className="form-grid">
      {F('name', 'Product name *')}{F('sku', 'SKU *')}{F('barcode', 'Barcode')}
      <div className="field"><label>Category *</label><select value={edit.category || ''} onChange={e => setEdit({ ...edit, category: e.target.value })}><option value="">Select…</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>{err.category && <div className="err">{err.category}</div>}</div>
      {F('brand', 'Brand')}{F('purchasePrice', 'Purchase price', 'number', { step: '0.01' })}{F('price', 'Selling price', 'number', { step: '0.01' })}
      {!edit.id && F('qty', 'Initial stock', 'number')}{F('min', 'Minimum stock level', 'number')}
      <div className="field"><label>Unit</label><select value={edit.unit} onChange={e => setEdit({ ...edit, unit: e.target.value })}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></div>
      <div className="field"><label>Supplier</label><select value={edit.supplierId || ''} onChange={e => setEdit({ ...edit, supplierId: e.target.value })}><option value="">None</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      {F('mfg', 'Manufacturing date', 'date')}{F('expiry', 'Expiry date', 'date')}</div>

      <div className="field pimg-field">
        <label htmlFor="pimg-url">Product Image URL</label>
        <div className="pimg-edit">
          <ProductImage src={legacy || urlValid ? imageUrl : ''} alt="Preview" size="preview" onStatus={setImgStatus} />
          <div className="pimg-input">
            <input id="pimg-url" type="url" inputMode="url" placeholder="https://example.com/product.jpg" value={legacy ? '' : imageUrl} onChange={e => setImage(e.target.value)} />
            {err.image && <div className="err">{err.image}</div>}
            {!err.image && urlValid && imgStatus === 'error' && <div className="err">This image could not be loaded. Check the link or try another one.</div>}
            {!err.image && urlValid && imgStatus === 'ok' && <div className="pimg-ok">Image loaded.</div>}
            {!imageUrl && <div className="pimg-hint">Paste a link starting with http:// or https://. Leave empty to use the placeholder.</div>}
            {legacy && <div className="pimg-hint">This product uses an image uploaded earlier. Paste a URL to replace it.</div>}
            {imageUrl && <button type="button" className="btn ghost sm" style={{ marginTop: 6 }} onClick={() => setImage('')}>Remove image</button>}
          </div>
        </div>
      </div>

      <div className="field"><label>Description</label><textarea rows={2} value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })} /></div>
      <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button><button className="btn">Save product</button></div></form></Modal>}

    {view && <Modal title={view.name} onClose={() => setView(null)}><ProductImage src={view.image} alt={view.name} size="lg" />
      {[['SKU', view.sku], ['Barcode', view.barcode], ['Category', view.category], ['Brand', view.brand], ['Stock', `${view.qty} ${view.unit} (min ${view.min})`], ['Purchase price', inv.money(view.purchasePrice)], ['Selling price', inv.money(view.price)], ['Supplier', suppliers.find(s => s.id === view.supplierId)?.name], ['Manufactured', inv.fmtDate(view.mfg)], ['Expires', inv.fmtDate(view.expiry)], ['Description', view.description]].map(([k, v]) => <div className="list-item" key={k}><span style={{ color: 'var(--muted)' }}>{k}</span><span>{v || '—'}</span></div>)}</Modal>}
    {del && <Confirm text={`Delete "${del.name}"? Its past movements and orders stay in your history.`} onNo={() => setDel(null)} onYes={() => { inv.deleteProduct(del.id); inv.toast('Product deleted'); setDel(null); }} />}</>;
}