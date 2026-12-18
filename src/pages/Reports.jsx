import { useState, useMemo } from 'react';
import DataTable from '../components/DataTable'; import { useInventory } from '../context/InventoryContext';
import { downloadCSV, printPage } from '../utils/exportUtils'; import { stockStatus, num, daysUntil } from '../utils/calculations';
const TYPES = ['Stock', 'Low stock', 'Out of stock', 'Purchases', 'Sales', 'Stock movement', 'Inventory valuation', 'Product performance', 'Suppliers', 'Expiry'];
export default function Reports() {
  const inv = useInventory(); const [type, setType] = useState('Stock'); const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [cat, setCat] = useState(''); const [prod, setProd] = useState(''); const [sup, setSup] = useState('');
  const inRange = (d) => (!from || d >= from) && (!to || d <= to + 'T23:59:59');
  const { columns, rows } = useMemo(() => {
    const P = inv.products.filter(p => (!cat || p.category === cat) && (!prod || p.id === prod) && (!sup || p.supplierId === sup));
    const L = (key, label) => ({ key, label }); const sname = (id) => inv.suppliers.find(s => s.id === id)?.name || '';
    const pc = [L('name', 'Product'), L('sku', 'SKU'), L('category', 'Category'), L('qty', 'Quantity'), L('min', 'Minimum'), L('unit', 'Unit')];
    const hasProd = (o) => (!prod || o.items.some(i => i.productId === prod));
    switch (type) {
      case 'Stock': return { columns: pc, rows: P };
      case 'Low stock': return { columns: pc, rows: P.filter(p => stockStatus(p) === 'low') };
      case 'Out of stock': return { columns: pc, rows: P.filter(p => stockStatus(p) === 'out') };
      case 'Purchases': return { columns: [L('number', 'PO #'), L('date', 'Date'), L('supplier', 'Supplier'), L('status', 'Status'), L('total', 'Total')], rows: inv.purchases.filter(p => inRange(p.date) && hasProd(p) && (!sup || p.supplierId === sup)).map(p => ({ ...p, supplier: sname(p.supplierId) })) };
      case 'Sales': return { columns: [L('number', 'Invoice'), L('date', 'Date'), L('customer', 'Customer'), L('payment', 'Payment'), L('status', 'Status'), L('total', 'Total')], rows: inv.sales.filter(s => inRange(s.date) && hasProd(s)).map(s => ({ ...s, customer: inv.customers.find(c => c.id === s.customerId)?.name || '' })) };
      case 'Stock movement': return { columns: [L('date', 'Date'), L('productName', 'Product'), L('type', 'Type'), L('qty', 'Qty'), L('before', 'Before'), L('after', 'After'), L('ref', 'Reference')], rows: inv.stock.filter(m => inRange(m.date) && (!prod || m.productId === prod)).map(m => ({ ...m, date: m.date.slice(0, 10) })) };
      case 'Inventory valuation': return { columns: [...pc.slice(0, 4), L('purchasePrice', 'Cost'), L('value', 'Value')], rows: P.map(p => ({ ...p, value: (num(p.qty) * num(p.purchasePrice)).toFixed(2) })) };
      case 'Product performance': return { columns: [L('name', 'Product'), L('sold', 'Units sold'), L('revenue', 'Revenue')], rows: P.map(p => { let sold = 0, revenue = 0; inv.sales.filter(s => s.status !== 'Cancelled' && inRange(s.date)).forEach(s => s.items.forEach(i => { if (i.productId === p.id) { sold += num(i.qty); revenue += num(i.qty) * num(i.price); } })); return { ...p, sold, revenue: revenue.toFixed(2) }; }).sort((a, b) => b.sold - a.sold) };
      case 'Suppliers': return { columns: [L('name', 'Supplier'), L('company', 'Company'), L('orders', 'Orders'), L('spent', 'Total purchased')], rows: inv.suppliers.filter(s => !sup || s.id === sup).map(s => { const po = inv.purchases.filter(p => p.supplierId === s.id && p.status !== 'Cancelled'); return { ...s, orders: po.length, spent: po.reduce((a, p) => a + num(p.total), 0).toFixed(2) }; }) };
      default: return { columns: [...pc.slice(0, 4), L('expiry', 'Expiry date'), L('days', 'Days left')], rows: P.filter(p => p.expiry).map(p => ({ ...p, days: daysUntil(p.expiry) })).sort((a, b) => a.days - b.days) };
    }
  }, [type, from, to, cat, prod, sup, inv.products, inv.sales, inv.purchases, inv.stock, inv.suppliers]);
  return <><div className="head no-print"><h1>Reports</h1><div className="row"><button className="btn ghost" onClick={() => downloadCSV(`${type}-report`, columns, rows)}>Export CSV</button><button className="btn ghost" onClick={printPage}>Print / Save as PDF</button></div></div>
    <div className="card no-print" style={{ marginBottom: 14 }}><div className="form-grid">
      <div className="field"><label>Report</label><select value={type} onChange={e => setType(e.target.value)}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
      <div className="field"><label>From</label><input type="date" value={from} onChange={e => setFrom(e.target.value)} /></div><div className="field"><label>To</label><input type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
      <div className="field"><label>Category</label><select value={cat} onChange={e => setCat(e.target.value)}><option value="">All</option>{inv.categories.map(c => <option key={c.id}>{c.name}</option>)}</select></div>
      <div className="field"><label>Product</label><select value={prod} onChange={e => setProd(e.target.value)}><option value="">All</option>{inv.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div className="field"><label>Supplier</label><select value={sup} onChange={e => setSup(e.target.value)}><option value="">All</option>{inv.suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div></div></div>
    <h2 style={{ marginBottom: 8 }}>{type} report</h2><DataTable columns={columns} rows={rows} pageSize={50} empty="No records match these filters." /></>;
}
