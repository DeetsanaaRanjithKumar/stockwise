import { useState } from 'react';
import DataTable from '../components/DataTable'; import OrderForm from '../components/OrderForm'; import Modal, { Confirm } from '../components/Modal';
import { useInventory } from '../context/InventoryContext'; import { printPage } from '../utils/exportUtils';
const PAY = ['Paid', 'Unpaid', 'Partially Paid'];
export default function Sales() {
  const inv = useInventory(); const [adding, setAdding] = useState(false); const [view, setView] = useState(null); const [cancel, setCancel] = useState(null);
  const cust = (id) => inv.customers.find(c => c.id === id);
  const rows = [...inv.sales].reverse().map(s => ({ ...s, customer: cust(s.customerId)?.name || 'Deleted customer' }));
  const setPay = (s, p) => { let paid = 0; if (p === 'Partially Paid') { const v = prompt(`Amount paid so far (total ${s.total})`, s.paid || 0); if (v === null) return; paid = +v; if (isNaN(paid) || paid <= 0 || paid >= s.total) return inv.toast('Enter an amount between 0 and the total.', 'err'); } inv.setPayment(s.id, p, paid); };
  return <>
    <div className="head no-print"><h1>Sales</h1><button className="btn" onClick={() => setAdding(true)}>New sale</button></div>
    <DataTable rows={rows} searchKeys={['number', 'customer', 'payment', 'status']} empty="No sales yet."
      columns={[{ key: 'number', label: 'Invoice' }, { key: 'date', label: 'Date', render: s => inv.fmtDate(s.date) }, { key: 'customer', label: 'Customer' }, { key: 'total', label: 'Total', render: s => inv.money(s.total) },
        { key: 'status', label: 'Status', render: s => <span className={`badge ${s.status === 'Cancelled' ? 'bad' : 'ok'}`}>{s.status}</span> },
        { key: 'payment', label: 'Payment', render: s => <select style={{ width: 'auto' }} disabled={s.status === 'Cancelled'} value={s.payment} onChange={e => setPay(s, e.target.value)}>{PAY.map(p => <option key={p}>{p}</option>)}</select> }]}
      actions={s => <><button className="btn ghost sm" onClick={() => setView(s)}>Invoice</button>{s.status !== 'Cancelled' && <button className="btn danger sm" onClick={() => setCancel(s)}>Cancel</button>}</>} />
    {adding && <OrderForm title="New sale" partyLabel="Customer" parties={inv.customers} priceField="price" statusKey="payment" statusLabel="Payment status" statusOptions={PAY}
      onClose={() => setAdding(false)} onSave={(o) => { const e = inv.saveSale({ ...o, customerId: o.partyId, paid: 0 }); if (!e) { inv.toast('Sale confirmed. Stock updated.'); setAdding(false); } return e; }} />}
    {view && <Modal title="Invoice" onClose={() => setView(null)}><div className="invoice"><h2>{inv.settings.business || 'Your business'}</h2><p>Invoice {view.number} · {inv.fmtDate(view.date)}<br />Bill to: {cust(view.customerId)?.name || 'Customer'}<br />Payment: {view.payment}{view.payment === 'Partially Paid' && ` (${inv.money(view.paid)} paid)`}</p>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>{view.items.map((i, k) => <tr key={k}><td>{i.name}</td><td>{i.qty}</td><td>{inv.money(i.price)}</td><td>{inv.money(i.qty * i.price)}</td></tr>)}</tbody></table>
      <p style={{ textAlign: 'right' }}>Subtotal {inv.money(view.subtotal)}<br />Discount −{inv.money(view.discount)}<br />Tax {inv.money(view.tax)}<br /><b>Total {inv.money(view.total)}</b></p></div>
      <div className="row no-print" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={printPage}>Print invoice</button></div></Modal>}
    {cancel && <Confirm text={`Cancel ${cancel.number}? Stock will be returned to inventory.`} onNo={() => setCancel(null)} onYes={() => { inv.cancelSale(cancel.id); inv.toast('Sale cancelled, stock restored'); setCancel(null); }} />}</>;
}
