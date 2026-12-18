import CrudPage from '../components/CrudPage';
const F = [['name', 'Supplier name', 1], ['company', 'Company name'], ['contact', 'Contact person'], ['email', 'Email'], ['phone', 'Phone number'], ['gst', 'GST number'], ['address', 'Address'], ['notes', 'Notes']];
export default function Suppliers() {
  return <CrudPage title="Suppliers" col="suppliers" label="Supplier" searchKeys={['name', 'company', 'email', 'phone']}
    fields={F.map(([key, label, required]) => ({ key, label, required: !!required, type: key === 'notes' ? 'textarea' : 'text', full: key === 'notes' || key === 'address' }))}
    columns={[{ key: 'name', label: 'Supplier', sortable: true }, { key: 'company', label: 'Company' }, { key: 'contact', label: 'Contact' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }]}
    details={(s, inv) => { const ps = inv.products.filter(p => p.supplierId === s.id); const po = inv.purchases.filter(p => p.supplierId === s.id);
      return <><p>{s.company} · {s.email} · {s.phone}<br />{s.address} · GST {s.gst || '—'}</p><h2>Supplied products</h2>{ps.length ? ps.map(p => <div className="list-item" key={p.id}><span>{p.name}</span><span>{p.qty} {p.unit}</span></div>) : <div className="empty">None</div>}
        <h2 style={{ marginTop: 14 }}>Purchase history</h2>{po.length ? po.map(p => <div className="list-item" key={p.id}><span>{p.number} · {inv.fmtDate(p.date)}</span><span>{inv.money(p.total)} · {p.status}</span></div>) : <div className="empty">None</div>}</>; }} />;
}
