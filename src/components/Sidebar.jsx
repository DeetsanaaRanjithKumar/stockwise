import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
const items = [['/', 'Dashboard'], ['/products', 'Products'], ['/stock', 'Stock Management'], ['/categories', 'Categories'], ['/suppliers', 'Suppliers'], ['/purchases', 'Purchases'], ['/sales', 'Sales'], ['/customers', 'Customers'], ['/reports', 'Reports'], ['/notifications', 'Notifications'], ['/profile', 'My Profile'], ['/settings', 'Settings']];
export default function Sidebar({ open, close }) {
  const { logout } = useAuth(); const nav = useNavigate(); const { settings } = useInventory();
  return <aside className={`sidebar ${open ? 'open' : ''}`}><div className="brand">{settings.business || 'StockWise'}</div>
    {items.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={close}>{label}</NavLink>)}
    <button className="link" onClick={() => { logout(); nav('/login'); }}>Logout</button></aside>;
}
