// import { useMemo } from 'react';
// import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
// import DashboardCard from '../components/DashboardCard'; import { useInventory } from '../context/InventoryContext';
// import { inventoryValue, stockStatus, monthKey, num } from '../utils/calculations';
// const COLORS = ['#14284b', '#3b6fd4', '#e0a030', '#1f8a5b', '#c23b3b', '#7a56c2'];
// export default function Dashboard() {
//   const inv = useInventory(); const { products, sales, purchases, suppliers, customers, activity } = inv;
//   const live = sales.filter(s => s.status !== 'Cancelled');
//   const d = useMemo(() => {
//     const months = {}; const add = (k, f, v) => { months[k] = months[k] || { month: k, sales: 0, purchases: 0 }; months[k][f] += v; };
//     live.forEach(s => add(monthKey(s.date), 'sales', num(s.total))); purchases.filter(p => p.status !== 'Cancelled').forEach(p => add(monthKey(p.date), 'purchases', num(p.total)));
//     const cats = {}; products.forEach(p => { cats[p.category || 'None'] = (cats[p.category || 'None'] || 0) + 1; });
//     const top = {}; live.forEach(s => s.items.forEach(i => { top[i.name] = (top[i.name] || 0) + num(i.qty); }));
//     return { monthly: Object.values(months).sort((a, b) => a.month.localeCompare(b.month)), cats: Object.entries(cats).map(([name, value]) => ({ name, value })), top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), stock: [...products].sort((a, b) => b.qty - a.qty).slice(0, 8).map(p => ({ name: p.name, qty: p.qty })) };
//   }, [products, sales, purchases]);
//   const recent = [...sales.map(s => ({ id: s.id, t: `Sale ${s.number}`, a: s.total, date: s.date })), ...purchases.map(p => ({ id: p.id, t: `Purchase ${p.number}`, a: p.total, date: p.date }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
//   const empty = <div className="empty">No data yet.</div>;
//   return <>
//     <div className="head"><h1>Dashboard</h1></div>
//     {products.length === 0 && <div className="card" style={{ marginBottom: 14 }}>Your inventory is empty. Add products, or load demo data from Settings.</div>}
//     <div className="grid g4" style={{ marginBottom: 14 }}>
//       <DashboardCard label="Total products" value={products.length} /><DashboardCard label="Total stock quantity" value={products.reduce((s, p) => s + num(p.qty), 0)} />
//       <DashboardCard label="Inventory value" value={inv.money(inventoryValue(products))} /><DashboardCard label="Low stock" value={products.filter(p => stockStatus(p) === 'low').length} tone="warn" />
//       <DashboardCard label="Out of stock" value={products.filter(p => stockStatus(p) === 'out').length} tone="bad" /><DashboardCard label="Suppliers" value={suppliers.length} />
//       <DashboardCard label="Customers" value={customers.length} /><DashboardCard label="Total sales" value={inv.money(live.reduce((s, x) => s + num(x.total), 0))} tone="ok" /></div>
//     <div className="grid g2">
//       <div className="card"><h2>Monthly sales</h2><div className="chart-box">{d.monthly.length ? <ResponsiveContainer><BarChart data={d.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="sales" fill="#14284b" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer> : empty}</div></div>
//       <div className="card"><h2>Purchases vs sales</h2><div className="chart-box">{d.monthly.length ? <ResponsiveContainer><LineChart data={d.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Legend /><Line dataKey="sales" stroke="#14284b" strokeWidth={2} /><Line dataKey="purchases" stroke="#e0a030" strokeWidth={2} /></LineChart></ResponsiveContainer> : empty}</div></div>
//       <div className="card"><h2>Stock overview</h2><div className="chart-box">{d.stock.length ? <ResponsiveContainer><BarChart data={d.stock}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="qty" fill="#3b6fd4" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer> : empty}</div></div>
//       <div className="card"><h2>Category distribution</h2><div className="chart-box">{d.cats.length ? <ResponsiveContainer><PieChart><Pie data={d.cats} dataKey="value" nameKey="name" outerRadius={90} label>{d.cats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer> : empty}</div></div>
//       <div className="card"><h2>Recent transactions</h2>{recent.length ? recent.map(r => <div className="list-item" key={r.id}><span>{r.t} · {inv.fmtDate(r.date)}</span><b>{inv.money(r.a)}</b></div>) : empty}</div>
//       <div className="card"><h2>Top-selling products</h2>{d.top.length ? d.top.map(([n, q]) => <div className="list-item" key={n}><span>{n}</span><b>{q} sold</b></div>) : empty}</div>
//       <div className="card"><h2>Recent activity</h2>{activity.length ? activity.slice(0, 8).map(a => <div className="list-item" key={a.id}><span>{a.text}</span><span style={{ color: 'var(--muted)' }}>{inv.fmtDate(a.date)}</span></div>) : empty}</div></div></>;
// }


import { useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Sector, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Package, Layers, Wallet, AlertTriangle, PackageX, Truck, Users, TrendingUp } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import { useInventory } from '../context/InventoryContext';
import { inventoryValue, stockStatus, monthKey, num } from '../utils/calculations';

const COLORS = ['#1d4180', '#14b8a6', '#f59e0b', '#6366f1', '#ef4444', '#0ea5e9'];
const AXIS = { fontSize: 12, fill: '#7b8aa0' };

/* Floating tooltip shared by all charts */
function ChartTip({ active, payload, label, fmt, names, extra }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="dash-tip">
      <div className="dash-tip-title">{label ?? payload[0].name}</div>
      {payload.map((p) => (
        <div className="dash-tip-row" key={p.dataKey || p.name}>
          <span className="dot" style={{ background: p.color || p.payload?.fill }} />
          <span>{names?.[p.dataKey] || p.name}</span>
          <b>{fmt ? fmt(p.value, p) : p.value}</b>
        </div>
      ))}
      {extra && <div className="dash-tip-extra">{extra(row)}</div>}
    </div>
  );
}

export default function Dashboard() {
  const inv = useInventory();
  const { products, sales, purchases, suppliers, customers, activity } = inv;
  const live = sales.filter(s => s.status !== 'Cancelled');
  const [barA, setBarA] = useState(null);
  const [stockA, setStockA] = useState(null);
  const [pieA, setPieA] = useState(null);

  const d = useMemo(() => {
    const months = {};
    const add = (k, f, v) => { months[k] = months[k] || { month: k, sales: 0, purchases: 0, orders: 0 }; months[k][f] += v; };
    live.forEach(s => { add(monthKey(s.date), 'sales', num(s.total)); add(monthKey(s.date), 'orders', 1); });
    purchases.filter(p => p.status !== 'Cancelled').forEach(p => add(monthKey(p.date), 'purchases', num(p.total)));
    const cats = {}; products.forEach(p => { cats[p.category || 'None'] = (cats[p.category || 'None'] || 0) + 1; });
    const totalCats = products.length || 1;
    const top = {}; live.forEach(s => s.items.forEach(i => { top[i.name] = (top[i.name] || 0) + num(i.qty); }));
    return {
      monthly: Object.values(months).sort((a, b) => a.month.localeCompare(b.month)),
      cats: Object.entries(cats).map(([name, value]) => ({ name, value, percent: Math.round(value / totalCats * 100) })),
      top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5),
      stock: [...products].sort((a, b) => b.qty - a.qty).slice(0, 8).map(p => ({ name: p.name, qty: num(p.qty), unit: p.unit, min: num(p.min), status: stockStatus(p) })),
    };
  }, [products, sales, purchases]);

  const recent = [
    ...sales.map(s => ({ id: s.id, t: `Sale ${s.number}`, kind: 'Sale', a: s.total, date: s.date })),
    ...purchases.map(p => ({ id: p.id, t: `Purchase ${p.number}`, kind: 'Purchase', a: p.total, date: p.date })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const topMax = d.top[0]?.[1] || 1;
  const empty = <div className="empty">No data yet.</div>;
  const statusText = { in: 'In stock', low: 'Low stock', out: 'Out of stock' };

  return (
    <div className="dash">
      <div className="head"><h1>Dashboard</h1></div>
      {products.length === 0 && <div className="dash-widget" style={{ marginBottom: 16 }}>Your inventory is empty. Add products, or load demo data from Settings.</div>}

      <h2 className="dash-section">Overview</h2>
      <div className="grid g4 dash-block">
        <DashboardCard label="Total products" value={products.length} tone="blue" icon={Package} />
        <DashboardCard label="Total stock quantity" value={products.reduce((s, p) => s + num(p.qty), 0)} tone="teal" icon={Layers} />
        <DashboardCard label="Inventory value" value={inv.money(inventoryValue(products))} tone="indigo" icon={Wallet} />
        <DashboardCard label="Total sales" value={inv.money(live.reduce((s, x) => s + num(x.total), 0))} tone="green" icon={TrendingUp} />
        <DashboardCard label="Low stock" value={products.filter(p => stockStatus(p) === 'low').length} tone="amber" icon={AlertTriangle} />
        <DashboardCard label="Out of stock" value={products.filter(p => stockStatus(p) === 'out').length} tone="red" icon={PackageX} />
        <DashboardCard label="Suppliers" value={suppliers.length} tone="violet" icon={Truck} />
        <DashboardCard label="Customers" value={customers.length} tone="sky" icon={Users} />
      </div>

      <h2 className="dash-section">Analytics</h2>
      <div className="grid g2 dash-block">
        <div className="dash-widget">
          <h3>Monthly sales</h3>
          <div className="chart-box">{d.monthly.length ? (
            <ResponsiveContainer><BarChart data={d.monthly} onMouseLeave={() => setBarA(null)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e9f2" />
              <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} /><YAxis tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip offset={16} wrapperStyle={{ zIndex: 20, outline: 'none' }} cursor={{ fill: 'rgba(20,65,128,.07)' }}
                content={<ChartTip names={{ sales: 'Sales' }} fmt={(v) => inv.money(v)} extra={(r) => `${r.orders} order${r.orders === 1 ? '' : 's'} this month`} />} />
              <Bar dataKey="sales" radius={[6, 6, 0, 0]} maxBarSize={48} animationDuration={600} onMouseEnter={(_, i) => setBarA(i)}>
                {d.monthly.map((_, i) => <Cell key={i} fill={barA === i ? '#14b8a6' : '#1d4180'} fillOpacity={barA === null || barA === i ? 1 : 0.45} style={{ transition: 'fill-opacity .2s, fill .2s' }} />)}
              </Bar></BarChart></ResponsiveContainer>) : empty}</div>
        </div>

        <div className="dash-widget">
          <h3>Purchases vs sales</h3>
          <div className="chart-box">{d.monthly.length ? (
            <ResponsiveContainer><LineChart data={d.monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e9f2" />
              <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} /><YAxis tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip offset={16} wrapperStyle={{ zIndex: 20, outline: 'none' }} cursor={{ stroke: '#94a3b8', strokeDasharray: '4 4' }}
                content={<ChartTip names={{ sales: 'Sales', purchases: 'Purchases' }} fmt={(v) => inv.money(v)} />} />
              <Legend iconType="circle" />
              <Line dataKey="sales" name="Sales" stroke="#1d4180" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 7, strokeWidth: 3, stroke: '#fff' }} />
              <Line dataKey="purchases" name="Purchases" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 7, strokeWidth: 3, stroke: '#fff' }} />
            </LineChart></ResponsiveContainer>) : empty}</div>
        </div>

        <div className="dash-widget">
          <h3>Stock overview</h3>
          <div className="chart-box">{d.stock.length ? (
            <ResponsiveContainer><BarChart data={d.stock} onMouseLeave={() => setStockA(null)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e9f2" />
              <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} interval={0} tickFormatter={(v) => (v.length > 9 ? v.slice(0, 8) + '…' : v)} />
              <YAxis tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip offset={16} wrapperStyle={{ zIndex: 20, outline: 'none' }} cursor={{ fill: 'rgba(20,184,166,.08)' }}
                content={<ChartTip names={{ qty: 'On hand' }} fmt={(v, p) => `${v} ${p.payload.unit || ''}`} extra={(r) => `Minimum ${r.min} · ${statusText[r.status]}`} />} />
              <Bar dataKey="qty" radius={[6, 6, 0, 0]} maxBarSize={40} animationDuration={600} onMouseEnter={(_, i) => setStockA(i)}>
                {d.stock.map((s, i) => <Cell key={i} fill={s.status === 'out' ? '#ef4444' : s.status === 'low' ? '#f59e0b' : '#3b82c4'} fillOpacity={stockA === null || stockA === i ? 1 : 0.4} style={{ transition: 'fill-opacity .2s' }} />)}
              </Bar></BarChart></ResponsiveContainer>) : empty}</div>
        </div>

        <div className="dash-widget">
          <h3>Category distribution</h3>
          <div className="chart-box">{d.cats.length ? (
            <ResponsiveContainer><PieChart>
              <Tooltip offset={16} wrapperStyle={{ zIndex: 20, outline: 'none' }}
                content={<ChartTip names={{ value: 'Products' }} fmt={(v) => v} extra={(r) => `${r.percent}% of all products`} />} />
              <Legend iconType="circle" />
              <Pie data={d.cats} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={2} animationDuration={600}
                activeIndex={pieA ?? undefined} activeShape={(p) => <Sector {...p} outerRadius={p.outerRadius + 8} />}
                onMouseEnter={(_, i) => setPieA(i)} onMouseLeave={() => setPieA(null)}>
                {d.cats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={pieA === null || pieA === i ? 1 : 0.45} stroke="#fff" strokeWidth={2} style={{ transition: 'fill-opacity .2s' }} />)}
              </Pie></PieChart></ResponsiveContainer>) : empty}</div>
        </div>
      </div>

      <h2 className="dash-section">Activity</h2>
      <div className="grid g2 dash-block">
        <div className="dash-widget">
          <h3>Recent transactions</h3>
          {recent.length ? recent.map(r => (
            <div className="dash-row" key={r.id}>
              <span><span className={`dash-pill ${r.kind === 'Sale' ? 'ok' : 'warn'}`}>{r.kind}</span> {r.t.split(' ')[1]} · {inv.fmtDate(r.date)}</span>
              <b>{inv.money(r.a)}</b>
            </div>)) : empty}
        </div>
        <div className="dash-widget">
          <h3>Top-selling products</h3>
          {d.top.length ? d.top.map(([n, q]) => (
            <div className="dash-row col" key={n}>
              <div className="between"><span>{n}</span><b>{q} sold</b></div>
              <div className="dash-bar"><span style={{ width: `${(q / topMax) * 100}%` }} /></div>
            </div>)) : empty}
        </div>
        <div className="dash-widget" style={{ gridColumn: '1 / -1' }}>
          <h3>Recent activity</h3>
          {activity.length ? activity.slice(0, 8).map(a => (
            <div className="dash-row" key={a.id}><span>{a.text}</span><span className="muted">{inv.fmtDate(a.date)}</span></div>)) : empty}
        </div>
      </div>
    </div>
  );
}