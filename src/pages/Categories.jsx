import CrudPage from '../components/CrudPage';
export default function Categories() {
  return <CrudPage title="Categories" col="categories" label="Category" searchKeys={['name', 'description']}
    fields={[{ key: 'name', label: 'Category name', required: true }, { key: 'description', label: 'Description', type: 'textarea', full: true }]}
    columns={[{ key: 'name', label: 'Name', sortable: true }, { key: 'description', label: 'Description' }]}
    canDelete={(r, inv) => { const n = inv.products.filter(p => p.category === r.name).length; return n ? `${n} product(s) use this category. Reassign them first.` : null; }}
    details={(r, inv) => { const ps = inv.products.filter(p => p.category === r.name); return ps.length ? <table><tbody>{ps.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.sku}</td><td>{p.qty} {p.unit}</td></tr>)}</tbody></table> : <div className="empty">No products in this category.</div>; }} />;
}
