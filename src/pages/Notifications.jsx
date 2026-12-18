// import { useInventory } from '../context/InventoryContext';
// export default function Notifications() {
//   const { notifications, markRead } = useInventory(); const unread = notifications.filter(n => !n.read);
//   return <><div className="head"><h1>Notifications</h1><button className="btn ghost" disabled={!unread.length} onClick={() => markRead(unread.map(n => n.id))}>Mark all as read</button></div>
//     {notifications.length === 0 ? <div className="card empty">You're all caught up. Alerts for low stock, expiry, purchases and sales appear here.</div>
//       : notifications.map(n => <div key={n.id} className={`notif ${n.type} ${n.read ? 'read' : ''}`}><span>{n.text}</span>{!n.read && <button className="btn ghost sm" onClick={() => markRead([n.id])}>Mark read</button>}</div>)}</>;
// }

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellRing, AlertTriangle, PackageX, CalendarClock, ShoppingCart, Receipt, Settings, Search, Check, CheckCheck, Trash2, Inbox } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Confirm } from '../components/Modal';

const CATS = [
  { key: 'all', label: 'All Notifications', icon: Bell, tone: 'navy' },
  { key: 'lowstock', label: 'Low Stock', icon: AlertTriangle, tone: 'amber' },
  { key: 'outofstock', label: 'Out of Stock', icon: PackageX, tone: 'red' },
  { key: 'expiry', label: 'Expiry Alerts', icon: CalendarClock, tone: 'violet' },
  { key: 'purchase', label: 'Purchase Updates', icon: ShoppingCart, tone: 'teal' },
  { key: 'sales', label: 'Sales Updates', icon: Receipt, tone: 'blue' },
  { key: 'system', label: 'System Notifications', icon: Settings, tone: 'slate' },
];
const META = Object.fromEntries(CATS.map(c => [c.key, c]));
const PRIORITY = { high: 'High', medium: 'Medium', low: 'Low' };
const time = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Notifications() {
  const { notifications, markRead, dismissNotifs, fmtDate } = useInventory();
  const nav = useNavigate();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState(false);

  const unread = notifications.filter(n => !n.read);
  const counts = useMemo(() => {
    const c = { all: notifications.length };
    notifications.forEach(n => { c[n.category] = (c[n.category] || 0) + 1; });
    return c;
  }, [notifications]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return notifications.filter(n => (tab === 'all' || n.category === tab) &&
      (!s || n.title.toLowerCase().includes(s) || n.text.toLowerCase().includes(s)));
  }, [notifications, tab, q]);

  const open = (n) => { if (!n.read) markRead([n.id]); if (n.link) nav(n.link); };
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

  const stats = [
    { label: 'Total notifications', value: notifications.length, icon: Bell, tone: 'navy' },
    { label: 'Unread', value: unread.length, icon: BellRing, tone: 'teal' },
    { label: 'Low stock alerts', value: counts.lowstock || 0, icon: AlertTriangle, tone: 'amber' },
    { label: 'Expiry alerts', value: counts.expiry || 0, icon: CalendarClock, tone: 'violet' },
  ];

  return (
    <div className="nt">
      <div className="head">
        <div>
          <h1>Notifications</h1>
          <p className="nt-subtitle">Stay on top of stock levels, expiry dates, purchases and sales.</p>
        </div>
        <div className="row">
          <button className="btn ghost" disabled={!unread.length} onClick={() => markRead(unread.map(n => n.id))}><CheckCheck size={16} /> Mark all as read</button>
          <button className="btn ghost nt-danger" disabled={!notifications.length} onClick={() => setConfirm(true)}><Trash2 size={16} /> Clear all</button>
        </div>
      </div>

      <div className="grid g4 nt-stats">
        {stats.map(s => { const Icon = s.icon; return (
          <div key={s.label} className={`nt-stat nt-${s.tone}`}>
            <span className="nt-stat-icon"><Icon size={20} /></span>
            <div><div className="nt-stat-value">{s.value}</div><div className="nt-stat-label">{s.label}</div></div>
          </div>); })}
      </div>

      <div className="nt-toolbar">
        <div className="nt-tabs" role="tablist" aria-label="Notification categories">
          {CATS.map(c => { const Icon = c.icon; return (
            <button key={c.key} role="tab" aria-selected={tab === c.key} className={`nt-tab ${tab === c.key ? 'on' : ''}`} onClick={() => setTab(c.key)}>
              <Icon size={15} />{c.label}<span className="nt-count">{counts[c.key] || 0}</span>
            </button>); })}
        </div>
        <div className="nt-search"><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by title or description" aria-label="Search notifications" /></div>
      </div>

      {shown.length === 0 ? (
        <div className="nt-empty">
          <span className="nt-empty-icon"><Inbox size={30} /></span>
          <h3>{notifications.length === 0 ? "You're all caught up" : 'No matching notifications'}</h3>
          <p>{notifications.length === 0 ? 'Alerts for low stock, expiry, purchases and sales will appear here.' : 'Try another category or clear the search box.'}</p>
        </div>
      ) : (
        <div className="nt-list">
          {shown.map(n => { const m = META[n.category] || META.system; const Icon = m.icon; return (
            <div key={n.id} className={`nt-card nt-${m.tone} ${n.read ? 'read' : 'unread'}`} role="button" tabIndex={0}
              onClick={() => open(n)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } }}>
              <span className="nt-icon"><Icon size={20} /></span>
              <div className="nt-body">
                <div className="nt-title">
                  {!n.read && <span className="nt-dot" title="Unread" />}
                  <b>{n.title}</b>
                  <span className={`nt-prio ${n.priority}`}>{PRIORITY[n.priority]}</span>
                  <span className="nt-cat">{m.label}</span>
                </div>
                <p className="nt-text">{n.text}</p>
                <div className="nt-meta">{fmtDate(n.date)} · {time(n.date)} · {n.read ? 'Read' : 'Unread'}</div>
              </div>
              <div className="nt-actions">
                {!n.read && <button className="nt-icon-btn" title="Mark as read" aria-label="Mark as read" onClick={stop(() => markRead([n.id]))}><Check size={16} /></button>}
                <button className="nt-icon-btn del" title="Delete" aria-label="Delete notification" onClick={stop(() => dismissNotifs([n.id]))}><Trash2 size={16} /></button>
              </div>
            </div>); })}
        </div>
      )}

      {confirm && <Confirm text={`Clear all ${notifications.length} notification(s)? Alerts for stock and expiry will return only if the condition happens again.`}
        onNo={() => setConfirm(false)} onYes={() => { dismissNotifs(notifications.map(n => n.id)); setConfirm(false); }} />}
    </div>
  );
}