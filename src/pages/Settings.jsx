import { useState } from 'react';
import { useInventory } from '../context/InventoryContext'; import { Confirm } from '../components/Modal';
export default function Settings() {
  const { settings, setSettings, seed, resetAll, toast, products, importLocal } = useInventory(); const [conf, setConf] = useState(false);
  const S = (k) => (e) => { setSettings(s => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })); };
  return <><div className="head"><h1>Settings</h1></div><div className="grid g2">
    <div className="card"><h2 style={{ marginBottom: 12 }}>Appearance and formats</h2>
      <div className="field"><label>Theme</label><select value={settings.theme} onChange={S('theme')}><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div className="field"><label>Currency</label><select value={settings.currency} onChange={S('currency')}>{['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'].map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="field"><label>Date format</label><select value={settings.dateFormat} onChange={S('dateFormat')}>{['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].map(c => <option key={c}>{c}</option>)}</select></div></div>
    <div className="card"><h2 style={{ marginBottom: 12 }}>Business and inventory</h2>
      <div className="field"><label>Business name (shown on invoices)</label><input value={settings.business} onChange={S('business')} /></div>
      <div className="field"><label>Warn about expiry within (days)</label><input type="number" min="0" value={settings.expiryDays} onChange={S('expiryDays')} /></div>
      <label className="chk"><input type="checkbox" checked={settings.notify} onChange={S('notify')} />Enable notifications</label></div>
    <div className="card"><h2 style={{ marginBottom: 12 }}>Data</h2><div className="row"><button className="btn ghost" onClick={() => products.length ? toast('Demo data can only be added to an empty inventory.', 'err') : seed()}>Load demo data</button><button className="btn ghost" onClick={importLocal}>Import old browser data</button><button className="btn danger" onClick={() => setConf(true)}>Clear inventory data</button></div></div></div>
    {conf && <Confirm text="Clear all products, orders, stock history and contacts? Accounts are kept." onNo={() => setConf(false)} onYes={() => { resetAll(); setConf(false); }} />}</>;
}