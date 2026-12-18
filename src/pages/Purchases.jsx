import { useState } from 'react';
import DataTable from '../components/DataTable'; import OrderForm from '../components/OrderForm'; import Modal from '../components/Modal';
import { useInventory } from '../context/InventoryContext';
const STATUSES = ['Pending', 'Ordered', 'Partially Received', 'Received', 'Cancelled'];
export default function Purchases() {
  const inv = useInventory(); const [adding, setAdding] = useState(false); const [view, setView] = useState(null);
  const nameOf = (id) => inv.suppliers.find(s => s.id === id)?.name || 'Deleted supplier';
  const changeStatus = (p, status) => { if (p.status === 'Received') return inv.toast('A received purchase cannot be changed.', 'err'); inv.savePurchase({ ...p, status }); inv.toast(status === 'Received' ? 'Marked received. Stock updated.' : 'Status updated'); };
  return <>
    <div className="head"><h1>Purchases</h1><button className="btn" onClick={() => setAdding(true)}>New purchase order</button></div>
    <DataTable rows={[...inv.purchases].reverse().map(p => ({ ...p, supplier: nameOf(p.partyId || p.supplierId) }))} searchKeys={['number', 'supplier', 'status']} empty="No purchase orders yet."
      columns={[{ key: 'number', label: 'PO #' }, { key: 'date', label: 'Date', render: p => inv.fmtDate(p.date) }, { key: 'supplier', label: 'Supplier' }, { key: 'total', label: 'Total', render: p => inv.money(p.total) },
        { key: 'status', label: 'Status', render: p => <select style={{ width: 'auto' }} value={p.status} disabled={p.status === 'Received'} onChange={e => changeStatus(p, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select> }]}
      actions={p => <button className="btn ghost sm" onClick={() => setView(p)}>View</button>} />
    {adding && <OrderForm title="New purchase order" partyLabel="Supplier" parties={inv.suppliers} priceField="purchasePrice" statusKey="status" statusLabel="Status" statusOptions={STATUSES}
      onClose={() => setAdding(false)} onSave={(o) => { inv.savePurchase({ ...o, supplierId: o.partyId }); inv.toast('Purchase order saved'); setAdding(false); return null; }} />}
    {view && <Modal title={view.number} onClose={() => setView(null)}>{view.items.map((i, k) => <div className="list-item" key={k}><span>{i.name} × {i.qty}</span><span>{inv.money(i.qty * i.price)}</span></div>)}
      <p>Subtotal {inv.money(view.subtotal)} · Discount {inv.money(view.discount)} · Tax {inv.money(view.tax)}<br /><b>Total {inv.money(view.total)}</b></p></Modal>}</>;
}
