// import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
// import { uGet, uSet, DEFAULT_SETTINGS } from '../utils/localStorage';
// import { useAuth } from './AuthContext';
// import { generateId, docNo } from '../utils/generateId';
// import { lineTotals, num, stockStatus, daysUntil } from '../utils/calculations';
// const Ctx = createContext(null);
// export const useInventory = () => useContext(Ctx);
// const COLS = ['products', 'categories', 'suppliers', 'customers', 'purchases', 'sales', 'stock', 'activity'];

// // Remounts the whole store whenever the logged-in user changes, so no state can leak between accounts.
// export function InventoryProvider({ children }) {
//   const { user } = useAuth();
//   return <InventoryStore key={user?.id || 'guest'} uid={user?.id || null}>{children}</InventoryStore>;
// }

// function InventoryStore({ uid, children }) {
//   // All reads/writes go to inventory_user_<uid>_<name>. With no user (logged out) nothing is read or written.
//   const load = (name, fallback) => (uid ? uGet(uid, name, fallback) : fallback);
//   const persist = (name, value) => { if (uid) uSet(uid, name, value); };
//   const arr = (v) => (Array.isArray(v) ? v : []);

//   const [data, setData] = useState(() => Object.fromEntries(COLS.map(c => [c, arr(load(c, []))])));
//   const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...load('settings', {}) }));
//   const [readIds, setReadIds] = useState(() => arr(load('readNotifs', [])));
//   const [dismissed, setDismissed] = useState(() => arr(load('dismissedNotifs', [])));
//   const [stamps, setStamps] = useState(() => { const s = load('notifStamps', {}); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; });
//   const [toasts, setToasts] = useState([]);

//   useEffect(() => { COLS.forEach(c => persist(c, data[c])); }, [data]);
//   useEffect(() => { persist('settings', settings); document.documentElement.dataset.theme = settings.theme; }, [settings]);
//   useEffect(() => { persist('readNotifs', readIds); }, [readIds]);

//   const toast = useCallback((msg, type = 'ok') => {
//     const id = generateId('t'); setToasts(t => [...t, { id, msg, type }]);
//     setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
//   }, []);
//   const patch = (fn) => setData(d => fn(d));
//   const log = (d, text) => ({ ...d, activity: [{ id: generateId('act'), text, date: new Date().toISOString() }, ...d.activity].slice(0, 300) });

//   const save = (col, rec, label) => patch(d => {
//     const exists = rec.id && d[col].some(x => x.id === rec.id);
//     const next = exists ? d[col].map(x => x.id === rec.id ? { ...x, ...rec } : x) : [...d[col], { ...rec, id: generateId(col.slice(0, 3)), createdAt: new Date().toISOString() }];
//     return log({ ...d, [col]: next }, `${exists ? 'Updated' : 'Added'} ${label || col}: ${rec.name || rec.number || ''}`);
//   });
//   const remove = (col, id, label) => patch(d => log({ ...d, [col]: d[col].filter(x => x.id !== id) }, `Deleted ${label || col}`));

//   // Records one stock movement and updates product qty. Returns error string or null.
//   const applyMovement = (d, { productId, type, qty, note, ref, location, toLocation }) => {
//     const p = d.products.find(x => x.id === productId); if (!p) return { error: 'Product not found.' };
//     const q = num(qty); if (!(q > 0) && type !== 'ADJUST') return { error: 'Quantity must be greater than 0.' };
//     let newQty = num(p.qty);
//     if (type === 'IN') newQty += q; else if (type === 'OUT') newQty -= q; else if (type === 'ADJUST') newQty = q;
//     if (newQty < 0) return { error: `Not enough stock for ${p.name} (available ${p.qty}).` };
//     if (type === 'TRANSFER' && q > num(p.qty)) return { error: `Not enough stock for ${p.name}.` };
//     const mv = { id: generateId('mv'), productId, productName: p.name, sku: p.sku, type, qty: q, before: num(p.qty), after: newQty, note: note || '', ref: ref || '', location: location || 'Main', toLocation: toLocation || '', date: new Date().toISOString() };
//     return { products: d.products.map(x => x.id === productId ? { ...x, qty: newQty } : x), stock: [mv, ...d.stock] };
//   };
//   const moveStock = (m) => {
//     let err = null;
//     setData(d => { const r = applyMovement(d, m); if (r.error) { err = r.error; return d; } return log({ ...d, products: r.products, stock: r.stock }, `Stock ${m.type.toLowerCase()}: ${d.products.find(p => p.id === m.productId)?.name} (${m.qty})`); });
//     return err;
//   };
//   // Pre-check outside setState so callers get a synchronous error
//   const checkMove = (m) => applyMovement(data, m).error || null;
//   const doMove = (m) => { const e = checkMove(m); if (e) { toast(e, 'err'); return false; } moveStock(m); return true; };

//   // ---- Purchases
//   const savePurchase = (po) => {
//     const number = po.id ? po.number : docNo('PO', data.purchases);
//     const totals = lineTotals(po.items, po.discount, po.tax, 'price');
//     const rec = { ...po, number, ...totals, posted: po.posted || false };
//     patch(d => {
//       let next = po.id ? d.purchases.map(x => x.id === po.id ? { ...x, ...rec } : x) : [...d.purchases, { ...rec, id: generateId('pur'), createdAt: new Date().toISOString() }];
//       let nd = { ...d, purchases: next };
//       const cur = next.find(x => x.number === number);
//       if (cur.status === 'Received' && !cur.posted) {            // guard against duplicate stock updates
//         for (const it of cur.items) { const r = applyMovement(nd, { productId: it.productId, type: 'IN', qty: it.qty, ref: number, note: 'Purchase received' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
//         nd = { ...nd, purchases: nd.purchases.map(x => x.number === number ? { ...x, posted: true } : x) };
//       }
//       return log(nd, `Purchase ${number} saved (${cur.status})`);
//     });
//   };
//   // ---- Sales (confirmed on save; stock deducted immediately)
//   const saveSale = (sale) => {
//     for (const it of sale.items) { const p = data.products.find(x => x.id === it.productId); if (!p || num(it.qty) > num(p.qty)) return `Not enough stock for ${p?.name || 'product'} (available ${p?.qty ?? 0}).`; }
//     const number = docNo('INV', data.sales); const totals = lineTotals(sale.items, sale.discount, sale.tax, 'price');
//     patch(d => {
//       let nd = d;
//       for (const it of sale.items) { const r = applyMovement(nd, { productId: it.productId, type: 'OUT', qty: it.qty, ref: number, note: 'Sale' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
//       return log({ ...nd, sales: [...nd.sales, { ...sale, ...totals, number, id: generateId('sal'), status: 'Confirmed', paid: sale.payment === 'Paid' ? totals.total : num(sale.paid), createdAt: new Date().toISOString() }] }, `Sale ${number} confirmed`);
//     });
//     return null;
//   };
//   const cancelSale = (id) => patch(d => {
//     const s = d.sales.find(x => x.id === id); if (!s || s.status === 'Cancelled') return d;
//     let nd = d; for (const it of s.items) { const r = applyMovement(nd, { productId: it.productId, type: 'IN', qty: it.qty, ref: s.number, note: 'Sale cancelled (reversal)' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
//     return log({ ...nd, sales: nd.sales.map(x => x.id === id ? { ...x, status: 'Cancelled' } : x) }, `Sale ${s.number} cancelled, stock restored`);
//   });
//   const setPayment = (id, payment, paid) => patch(d => ({ ...d, sales: d.sales.map(x => x.id === id ? { ...x, payment, paid: payment === 'Paid' ? x.total : num(paid) } : x) }));

//   // ---- Products: deleting keeps history since movements/orders store names
//   const deleteProduct = (id) => remove('products', id, 'product');

//   // ---- Notifications
//   // Stock/expiry alerts are derived from product data with a stable id per condition, so they are
//   // created once when the condition starts and removed when it ends. Purchase/sale/adjustment
//   // notifications come from the activity log, one per event, using the event's own id.
//   const rawNotifs = useMemo(() => {
//     const out = [];
//     data.products.forEach(p => {
//       const link = `/products?q=${encodeURIComponent(p.name)}`;
//       const s = stockStatus(p);
//       if (s === 'out') out.push({ id: `out-${p.id}`, category: 'outofstock', priority: 'high', title: 'Out of stock', text: `${p.name} (${p.sku}) has no stock left.`, link });
//       else if (s === 'low') out.push({ id: `low-${p.id}`, category: 'lowstock', priority: 'medium', title: 'Low stock', text: `${p.name} has ${p.qty} ${p.unit} left. Reorder level is ${p.min}.`, link });
//       const d = daysUntil(p.expiry);
//       if (d !== null && d < 0) out.push({ id: `exp-${p.id}-${p.expiry}`, category: 'expiry', priority: 'high', title: 'Product expired', text: `${p.name} expired ${-d} day(s) ago (${p.expiry}).`, link });
//       else if (d !== null && d <= num(settings.expiryDays)) out.push({ id: `soon-${p.id}-${p.expiry}`, category: 'expiry', priority: d <= 7 ? 'medium' : 'low', title: 'Expiring soon', text: `${p.name} expires in ${d} day(s) (${p.expiry}).`, link });
//     });
//     data.activity.forEach(a => {
//       const t = a.text; let n = null;
//       if (/^Purchase .* saved \(Received\)/.test(t)) n = { category: 'purchase', priority: 'medium', title: 'Purchase received', link: '/purchases' };
//       else if (/^Purchase /.test(t)) n = { category: 'purchase', priority: 'low', title: 'Purchase order updated', link: '/purchases' };
//       else if (/^Sale .* confirmed/.test(t)) n = { category: 'sales', priority: 'low', title: 'New sale confirmed', link: '/sales' };
//       else if (/^Sale .* cancelled/.test(t)) n = { category: 'sales', priority: 'medium', title: 'Sale cancelled', link: '/sales' };
//       else if (/^Stock adjust/.test(t)) n = { category: 'system', priority: 'medium', title: 'Stock adjusted', link: '/stock' };
//       else if (/^Stock (in|out|transfer)/.test(t)) n = { category: 'system', priority: 'low', title: 'Stock movement', link: '/stock' };
//       if (n) out.push({ ...n, id: a.id, text: t, date: a.date });
//     });
//     return out;
//   }, [data.products, data.activity, settings.expiryDays]);

//   // Remember when each derived alert first appeared
//   useEffect(() => {
//     const missing = rawNotifs.filter(n => !n.date && !stamps[n.id]);
//     if (!missing.length) return;
//     const now = new Date().toISOString();
//     setStamps(s => { const c = { ...s }; missing.forEach(n => { c[n.id] = c[n.id] || now; }); return c; });
//   }, [rawNotifs]);

//   // When a stock/expiry condition ends (e.g. restocked), forget its read/dismissed state
//   // so the alert shows again if the condition returns later
//   useEffect(() => {
//     const active = new Set(rawNotifs.map(n => n.id));
//     const keep = (id) => !/^(low|out|soon|exp)-/.test(id) || active.has(id);
//     setReadIds(r => (r.every(keep) ? r : r.filter(keep)));
//     setDismissed(r => (r.every(keep) ? r : r.filter(keep)));
//     setStamps(s => { const k = Object.keys(s); return k.every(keep) ? s : Object.fromEntries(k.filter(keep).map(i => [i, s[i]])); });
//   }, [rawNotifs]);

//   useEffect(() => { persist('dismissedNotifs', dismissed); }, [dismissed]);
//   useEffect(() => { persist('notifStamps', stamps); }, [stamps]);

//   const notifications = useMemo(() => rawNotifs
//     .filter(n => !dismissed.includes(n.id))
//     .map(n => ({ ...n, date: n.date || stamps[n.id] || new Date().toISOString(), read: readIds.includes(n.id) }))
//     .sort((a, b) => b.date.localeCompare(a.date)), [rawNotifs, dismissed, stamps, readIds]);
//   const markRead = (ids) => setReadIds(r => [...new Set([...r, ...ids])]);
//   const dismissNotifs = (ids) => setDismissed(d => [...new Set([...d, ...ids])]);

//   // ---- Settings-aware formatters
//   const money = (n) => new Intl.NumberFormat(undefined, { style: 'currency', currency: settings.currency }).format(num(n));
//   const fmtDate = (d) => { if (!d) return '—'; const x = new Date(d); const dd = String(x.getDate()).padStart(2, '0'), mm = String(x.getMonth() + 1).padStart(2, '0'), y = x.getFullYear();
//     return settings.dateFormat === 'MM/DD/YYYY' ? `${mm}/${dd}/${y}` : settings.dateFormat === 'YYYY-MM-DD' ? `${y}-${mm}-${dd}` : `${dd}/${mm}/${y}`; };

//   const seed = () => {
//     const cats = ['Electronics', 'Stationery', 'Groceries'].map(name => ({ id: generateId('cat'), name, description: '' }));
//     const sup = [{ id: generateId('sup'), name: 'Arun Traders', company: 'Arun Traders Pvt Ltd', contact: 'Arun', email: 'arun@example.com', phone: '9876543210', address: 'Coimbatore', gst: '33ABCDE1234F1Z5', notes: '' }];
//     const cus = [{ id: generateId('cus'), name: 'Meena Stores', email: 'meena@example.com', phone: '9123456780', address: 'Erode', type: 'Retail', notes: '' }];
//     const mk = (name, c, pp, sp, qty, min, unit) => ({ id: generateId('pro'), name, sku: `${name.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`, barcode: '', category: cats[c].name, brand: '', description: '', purchasePrice: pp, price: sp, qty, min, unit, supplierId: sup[0].id, image: '', mfg: '', expiry: '', createdAt: new Date().toISOString() });
//     setData(d => ({ ...d, categories: [...d.categories, ...cats], suppliers: [...d.suppliers, ...sup], customers: [...d.customers, ...cus],
//       products: [...d.products, mk('Wireless Mouse', 0, 400, 650, 25, 5, 'pcs'), mk('Notebook A5', 1, 30, 55, 4, 10, 'pcs'), mk('Basmati Rice', 2, 70, 95, 0, 20, 'kg')] }));
//     toast('Demo data added');
//   };
//   const resetAll = () => { setData(Object.fromEntries(COLS.map(c => [c, []]))); toast('All inventory data cleared'); };

//   return <Ctx.Provider value={{ ...data, settings, setSettings, toasts, toast, save, remove, deleteProduct, doMove, checkMove, savePurchase, saveSale, cancelSale, setPayment, notifications, markRead, dismissNotifs, money, fmtDate, seed, resetAll }}>{children}</Ctx.Provider>;
// }

import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { uGet, DEFAULT_SETTINGS } from '../utils/localStorage';
import { dbGetAll, dbSet } from '../utils/db';
import { useAuth } from './AuthContext';
import { generateId, docNo } from '../utils/generateId';
import { lineTotals, num, stockStatus, daysUntil } from '../utils/calculations';
const Ctx = createContext(null);
export const useInventory = () => useContext(Ctx);
const COLS = ['products', 'categories', 'suppliers', 'customers', 'purchases', 'sales', 'stock', 'activity'];
const emptyData = () => Object.fromEntries(COLS.map(c => [c, []]));

// Remounts the store whenever the logged-in user changes, so no state can leak between accounts.
export function InventoryProvider({ children }) {
  const { user } = useAuth();
  return <InventoryStore key={user?.id || 'guest'} uid={user?.id || null} email={user?.email || ''}>{children}</InventoryStore>;
}

function InventoryStore({ uid, email, children }) {
  const [loaded, setLoaded] = useState(!uid);          // guest: nothing to load
  const [loadError, setLoadError] = useState(false);
  const [data, setData] = useState(emptyData);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [readIds, setReadIds] = useState([]);
  const [dismissed, setDismissed] = useState([]);
  const [stamps, setStamps] = useState({});
  const [toasts, setToasts] = useState([]);
  const saved = useRef({});                             // last saved JSON per collection, avoids needless writes

  // ---- Load this user's data from Supabase once
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    dbGetAll().then(all => {
      if (!alive) return;
      if (!all) { setLoadError(true); return; }
      const arr = (v) => (Array.isArray(v) ? v : []);
      const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
      const next = Object.fromEntries(COLS.map(c => [c, arr(all[c])]));
      const st = { ...DEFAULT_SETTINGS, ...obj(all.settings) };
      const rd = arr(all.readNotifs), dm = arr(all.dismissedNotifs), sp = obj(all.notifStamps);
      COLS.forEach(c => { saved.current[c] = JSON.stringify(next[c]); });
      saved.current.settings = JSON.stringify(st); saved.current.readNotifs = JSON.stringify(rd);
      saved.current.dismissedNotifs = JSON.stringify(dm); saved.current.notifStamps = JSON.stringify(sp);
      setData(next); setSettings(st); setReadIds(rd); setDismissed(dm); setStamps(sp); setLoaded(true);
    });
    return () => { alive = false; };
  }, [uid]);

  // ---- Save changed collections under this user's row (never before the load has finished)
  const persist = (name, value) => {
    if (!uid || !loaded) return;
    const s = JSON.stringify(value);
    if (saved.current[name] === s) return;
    saved.current[name] = s;
    dbSet(uid, name, value);
  };
  useEffect(() => { COLS.forEach(c => persist(c, data[c])); }, [data, loaded]);
  useEffect(() => { persist('settings', settings); }, [settings, loaded]);
  useEffect(() => { persist('readNotifs', readIds); }, [readIds, loaded]);
  useEffect(() => { persist('dismissedNotifs', dismissed); }, [dismissed, loaded]);
  useEffect(() => { persist('notifStamps', stamps); }, [stamps, loaded]);
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; }, [settings.theme]);

  const toast = useCallback((msg, type = 'ok') => {
    const id = generateId('t'); setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  const patch = (fn) => setData(d => fn(d));
  const log = (d, text) => ({ ...d, activity: [{ id: generateId('act'), text, date: new Date().toISOString() }, ...d.activity].slice(0, 300) });

  const save = (col, rec, label) => patch(d => {
    const exists = rec.id && d[col].some(x => x.id === rec.id);
    const next = exists ? d[col].map(x => x.id === rec.id ? { ...x, ...rec } : x) : [...d[col], { ...rec, id: generateId(col.slice(0, 3)), createdAt: new Date().toISOString() }];
    return log({ ...d, [col]: next }, `${exists ? 'Updated' : 'Added'} ${label || col}: ${rec.name || rec.number || ''}`);
  });
  const remove = (col, id, label) => patch(d => log({ ...d, [col]: d[col].filter(x => x.id !== id) }, `Deleted ${label || col}`));

  // Records one stock movement and updates product qty. Returns error string or null.
  const applyMovement = (d, { productId, type, qty, note, ref, location, toLocation }) => {
    const p = d.products.find(x => x.id === productId); if (!p) return { error: 'Product not found.' };
    const q = num(qty); if (!(q > 0) && type !== 'ADJUST') return { error: 'Quantity must be greater than 0.' };
    let newQty = num(p.qty);
    if (type === 'IN') newQty += q; else if (type === 'OUT') newQty -= q; else if (type === 'ADJUST') newQty = q;
    if (newQty < 0) return { error: `Not enough stock for ${p.name} (available ${p.qty}).` };
    if (type === 'TRANSFER' && q > num(p.qty)) return { error: `Not enough stock for ${p.name}.` };
    const mv = { id: generateId('mv'), productId, productName: p.name, sku: p.sku, type, qty: q, before: num(p.qty), after: newQty, note: note || '', ref: ref || '', location: location || 'Main', toLocation: toLocation || '', date: new Date().toISOString() };
    return { products: d.products.map(x => x.id === productId ? { ...x, qty: newQty } : x), stock: [mv, ...d.stock] };
  };
  const moveStock = (m) => {
    let err = null;
    setData(d => { const r = applyMovement(d, m); if (r.error) { err = r.error; return d; } return log({ ...d, products: r.products, stock: r.stock }, `Stock ${m.type.toLowerCase()}: ${d.products.find(p => p.id === m.productId)?.name} (${m.qty})`); });
    return err;
  };
  const checkMove = (m) => applyMovement(data, m).error || null;
  const doMove = (m) => { const e = checkMove(m); if (e) { toast(e, 'err'); return false; } moveStock(m); return true; };

  // ---- Purchases
  const savePurchase = (po) => {
    const number = po.id ? po.number : docNo('PO', data.purchases);
    const totals = lineTotals(po.items, po.discount, po.tax, 'price');
    const rec = { ...po, number, ...totals, posted: po.posted || false };
    patch(d => {
      let next = po.id ? d.purchases.map(x => x.id === po.id ? { ...x, ...rec } : x) : [...d.purchases, { ...rec, id: generateId('pur'), createdAt: new Date().toISOString() }];
      let nd = { ...d, purchases: next };
      const cur = next.find(x => x.number === number);
      if (cur.status === 'Received' && !cur.posted) {            // guard against duplicate stock updates
        for (const it of cur.items) { const r = applyMovement(nd, { productId: it.productId, type: 'IN', qty: it.qty, ref: number, note: 'Purchase received' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
        nd = { ...nd, purchases: nd.purchases.map(x => x.number === number ? { ...x, posted: true } : x) };
      }
      return log(nd, `Purchase ${number} saved (${cur.status})`);
    });
  };
  // ---- Sales (confirmed on save; stock deducted immediately)
  const saveSale = (sale) => {
    for (const it of sale.items) { const p = data.products.find(x => x.id === it.productId); if (!p || num(it.qty) > num(p.qty)) return `Not enough stock for ${p?.name || 'product'} (available ${p?.qty ?? 0}).`; }
    const number = docNo('INV', data.sales); const totals = lineTotals(sale.items, sale.discount, sale.tax, 'price');
    patch(d => {
      let nd = d;
      for (const it of sale.items) { const r = applyMovement(nd, { productId: it.productId, type: 'OUT', qty: it.qty, ref: number, note: 'Sale' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
      return log({ ...nd, sales: [...nd.sales, { ...sale, ...totals, number, id: generateId('sal'), status: 'Confirmed', paid: sale.payment === 'Paid' ? totals.total : num(sale.paid), createdAt: new Date().toISOString() }] }, `Sale ${number} confirmed`);
    });
    return null;
  };
  const cancelSale = (id) => patch(d => {
    const s = d.sales.find(x => x.id === id); if (!s || s.status === 'Cancelled') return d;
    let nd = d; for (const it of s.items) { const r = applyMovement(nd, { productId: it.productId, type: 'IN', qty: it.qty, ref: s.number, note: 'Sale cancelled (reversal)' }); if (!r.error) nd = { ...nd, products: r.products, stock: r.stock }; }
    return log({ ...nd, sales: nd.sales.map(x => x.id === id ? { ...x, status: 'Cancelled' } : x) }, `Sale ${s.number} cancelled, stock restored`);
  });
  const setPayment = (id, payment, paid) => patch(d => ({ ...d, sales: d.sales.map(x => x.id === id ? { ...x, payment, paid: payment === 'Paid' ? x.total : num(paid) } : x) }));

  const deleteProduct = (id) => remove('products', id, 'product');

  // ---- Notifications (derived from this user's data)
  const rawNotifs = useMemo(() => {
    const out = [];
    data.products.forEach(p => {
      const link = `/products?q=${encodeURIComponent(p.name)}`;
      const s = stockStatus(p);
      if (s === 'out') out.push({ id: `out-${p.id}`, category: 'outofstock', priority: 'high', title: 'Out of stock', text: `${p.name} (${p.sku}) has no stock left.`, link });
      else if (s === 'low') out.push({ id: `low-${p.id}`, category: 'lowstock', priority: 'medium', title: 'Low stock', text: `${p.name} has ${p.qty} ${p.unit} left. Reorder level is ${p.min}.`, link });
      const d = daysUntil(p.expiry);
      if (d !== null && d < 0) out.push({ id: `exp-${p.id}-${p.expiry}`, category: 'expiry', priority: 'high', title: 'Product expired', text: `${p.name} expired ${-d} day(s) ago (${p.expiry}).`, link });
      else if (d !== null && d <= num(settings.expiryDays)) out.push({ id: `soon-${p.id}-${p.expiry}`, category: 'expiry', priority: d <= 7 ? 'medium' : 'low', title: 'Expiring soon', text: `${p.name} expires in ${d} day(s) (${p.expiry}).`, link });
    });
    data.activity.forEach(a => {
      const t = a.text; let n = null;
      if (/^Purchase .* saved \(Received\)/.test(t)) n = { category: 'purchase', priority: 'medium', title: 'Purchase received', link: '/purchases' };
      else if (/^Purchase /.test(t)) n = { category: 'purchase', priority: 'low', title: 'Purchase order updated', link: '/purchases' };
      else if (/^Sale .* confirmed/.test(t)) n = { category: 'sales', priority: 'low', title: 'New sale confirmed', link: '/sales' };
      else if (/^Sale .* cancelled/.test(t)) n = { category: 'sales', priority: 'medium', title: 'Sale cancelled', link: '/sales' };
      else if (/^Stock adjust/.test(t)) n = { category: 'system', priority: 'medium', title: 'Stock adjusted', link: '/stock' };
      else if (/^Stock (in|out|transfer)/.test(t)) n = { category: 'system', priority: 'low', title: 'Stock movement', link: '/stock' };
      if (n) out.push({ ...n, id: a.id, text: t, date: a.date });
    });
    return out;
  }, [data.products, data.activity, settings.expiryDays]);

  useEffect(() => {
    const missing = rawNotifs.filter(n => !n.date && !stamps[n.id]);
    if (!missing.length) return;
    const now = new Date().toISOString();
    setStamps(s => { const c = { ...s }; missing.forEach(n => { c[n.id] = c[n.id] || now; }); return c; });
  }, [rawNotifs]);

  useEffect(() => {
    if (!loaded) return;
    const active = new Set(rawNotifs.map(n => n.id));
    const keep = (id) => !/^(low|out|soon|exp)-/.test(id) || active.has(id);
    setReadIds(r => (r.every(keep) ? r : r.filter(keep)));
    setDismissed(r => (r.every(keep) ? r : r.filter(keep)));
    setStamps(s => { const k = Object.keys(s); return k.every(keep) ? s : Object.fromEntries(k.filter(keep).map(i => [i, s[i]])); });
  }, [rawNotifs, loaded]);

  const notifications = useMemo(() => rawNotifs
    .filter(n => !dismissed.includes(n.id))
    .map(n => ({ ...n, date: n.date || stamps[n.id] || new Date().toISOString(), read: readIds.includes(n.id) }))
    .sort((a, b) => b.date.localeCompare(a.date)), [rawNotifs, dismissed, stamps, readIds]);
  const markRead = (ids) => setReadIds(r => [...new Set([...r, ...ids])]);
  const dismissNotifs = (ids) => setDismissed(d => [...new Set([...d, ...ids])]);

  // ---- Formatters
  const money = (n) => new Intl.NumberFormat(undefined, { style: 'currency', currency: settings.currency }).format(num(n));
  const fmtDate = (d) => { if (!d) return '—'; const x = new Date(d); const dd = String(x.getDate()).padStart(2, '0'), mm = String(x.getMonth() + 1).padStart(2, '0'), y = x.getFullYear();
    return settings.dateFormat === 'MM/DD/YYYY' ? `${mm}/${dd}/${y}` : settings.dateFormat === 'YYYY-MM-DD' ? `${y}-${mm}-${dd}` : `${dd}/${mm}/${y}`; };

  const seed = () => {
    const cats = ['Electronics', 'Stationery', 'Groceries'].map(name => ({ id: generateId('cat'), name, description: '' }));
    const sup = [{ id: generateId('sup'), name: 'Arun Traders', company: 'Arun Traders Pvt Ltd', contact: 'Arun', email: 'arun@example.com', phone: '9876543210', address: 'Coimbatore', gst: '33ABCDE1234F1Z5', notes: '' }];
    const cus = [{ id: generateId('cus'), name: 'Meena Stores', email: 'meena@example.com', phone: '9123456780', address: 'Erode', type: 'Retail', notes: '' }];
    const mk = (name, c, pp, sp, qty, min, unit) => ({ id: generateId('pro'), name, sku: `${name.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`, barcode: '', category: cats[c].name, brand: '', description: '', purchasePrice: pp, price: sp, qty, min, unit, supplierId: sup[0].id, image: '', mfg: '', expiry: '', createdAt: new Date().toISOString() });
    setData(d => ({ ...d, categories: [...d.categories, ...cats], suppliers: [...d.suppliers, ...sup], customers: [...d.customers, ...cus],
      products: [...d.products, mk('Wireless Mouse', 0, 400, 650, 25, 5, 'pcs'), mk('Notebook A5', 1, 30, 55, 4, 10, 'pcs'), mk('Basmati Rice', 2, 70, 95, 0, 20, 'kg')] }));
    toast('Demo data added');
  };
  const resetAll = () => { setData(emptyData()); toast('All inventory data cleared'); };

  // One-time import of data saved in this browser before Supabase (matched by the same email address)
  const importLocal = () => {
    if (!COLS.every(c => data[c].length === 0)) return toast('Import works only on an empty inventory.', 'err');
    let lu = null;
    try { lu = JSON.parse(localStorage.getItem('sw_users') || '[]').find(u => u.email?.toLowerCase() === email.toLowerCase()); } catch { /* ignore */ }
    if (!lu) return toast('No old browser account found with this email.', 'err');
    const next = Object.fromEntries(COLS.map(c => { const v = uGet(lu.id, c, []); return [c, Array.isArray(v) ? v : []]; }));
    if (COLS.every(c => next[c].length === 0)) return toast('No old data found to import.', 'err');
    setData(next); toast('Old data imported');
  };

  if (loadError) return <div className="card" style={{ maxWidth: 420, margin: '80px auto', textAlign: 'center' }}><h2>Could not load your data</h2><p>Check your internet connection and try again.</p><button className="btn" onClick={() => window.location.reload()}>Retry</button></div>;
  if (!loaded) return <div className="spinner" aria-label="Loading" />;

  return <Ctx.Provider value={{ ...data, settings, setSettings, toasts, toast, save, remove, deleteProduct, doMove, checkMove, savePurchase, saveSale, cancelSale, setPayment, notifications, markRead, dismissNotifs, money, fmtDate, seed, resetAll, importLocal }}>{children}</Ctx.Provider>;
}