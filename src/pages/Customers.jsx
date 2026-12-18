import CrudPage from '../components/CrudPage';
export default function Customers() {
  return <CrudPage title="Customers" col="customers" label="Customer" searchKeys={['name', 'email', 'phone']}
    fields={[{ key: 'name', label: 'Customer name', required: true }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone number' }, { key: 'type', label: 'Customer type', options: ['Retail', 'Wholesale', 'Corporate'] }, { key: 'address', label: 'Address', full: true }, { key: 'notes', label: 'Notes', type: 'textarea', full: true }]}
    columns={[{ key: 'name', label: 'Customer', sortable: true }, { key: 'type', label: 'Type' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }]}
    details={(c, inv) => { const s = inv.sales.filter(x => x.customerId === c.id); return <><p>{c.email} · {c.phone}<br />{c.address}</p><h2>Purchase history</h2>
      {s.length ? s.map(x => <div className="list-item" key={x.id}><span>{x.number} · {inv.fmtDate(x.date)}</span><span>{inv.money(x.total)} · {x.payment} · {x.status}</span></div>) : <div className="empty">No purchases yet.</div>}</>; }} />;
}
