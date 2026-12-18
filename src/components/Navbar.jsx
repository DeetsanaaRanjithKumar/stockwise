import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
export default function Navbar({ toggle }) {
  const { user, logout } = useAuth(); const { notifications } = useInventory(); const nav = useNavigate();
  const [q, setQ] = useState(''); const [dd, setDd] = useState(false);
  const unread = notifications.filter(n => !n.read).length;
  return <header className="topbar"><button className="btn ghost menu-btn" onClick={toggle} aria-label="Menu">☰</button>
    <form className="grow" onSubmit={e => { e.preventDefault(); nav(`/products?q=${encodeURIComponent(q)}`); }}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products by name, SKU, barcode" aria-label="Global search" /></form>
    <Link to="/notifications" className="btn ghost sm" aria-label="Notifications">Alerts{unread > 0 && <span className="badge bad" style={{ marginLeft: 6 }}>{unread}</span>}</Link>
    <div className="dd"><button className="avatar" style={{ border: 0 }} onClick={() => setDd(d => !d)} aria-label="Account menu">
      {user.photo ? <img className="avatar" src={user.photo} alt="" /> : user.name?.[0]?.toUpperCase()}</button>
      {dd && <div className="dd-menu"><div style={{ padding: '6px 10px' }}><b>{user.name}</b><div style={{ color: 'var(--muted)', fontSize: 12 }}>{user.email}</div></div>
        <Link to="/profile" onClick={() => setDd(false)}>My profile</Link><Link to="/settings" onClick={() => setDd(false)}>Settings</Link>
        <button onClick={() => { logout(); nav('/login'); }}>Logout</button></div>}</div></header>;
}
