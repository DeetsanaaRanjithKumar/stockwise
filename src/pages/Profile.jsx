import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; import { useInventory } from '../context/InventoryContext';
import { isEmail, isPhone, passwordIssue, required, MAX_IMAGE_BYTES } from '../utils/validation';
export default function Profile() {
  const { user, updateUser, changePassword, logout } = useAuth(); const inv = useInventory(); const nav = useNavigate();
  const [f, setF] = useState({ name: user.name, email: user.email, phone: user.phone || '', business: user.business || '', businessAddress: user.businessAddress || '', gst: user.gst || '', about: user.about || '' });
  const [pw, setPw] = useState({ cur: '', next: '', conf: '' }); const [prefs, setPrefs] = useState({ notifyLow: user.notifyLow !== false, notifyExpiry: user.notifyExpiry !== false });
  const photo = (e) => { const file = e.target.files[0]; if (!file) return; if (file.size > MAX_IMAGE_BYTES) return inv.toast('Picture must be under 200 KB.', 'err'); const r = new FileReader(); r.onload = () => { updateUser({ photo: r.result }); inv.toast('Picture updated'); }; r.readAsDataURL(file); };
  const saveInfo = (e) => { e.preventDefault(); if (!required(f.name)) return inv.toast('Name is required.', 'err'); if (!isEmail(f.email)) return inv.toast('Enter a valid email.', 'err'); if (f.phone && !isPhone(f.phone)) return inv.toast('Enter a valid phone.', 'err');
    updateUser({ ...f, ...prefs }); inv.setSettings(s => ({ ...s, business: f.business })); inv.toast('Profile saved'); };
  // const savePw = (e) => { e.preventDefault(); const i = passwordIssue(pw.next) || (pw.next !== pw.conf ? 'Passwords do not match.' : null); if (i) return inv.toast(i, 'err'); const r = changePassword(pw.cur, pw.next); if (r) inv.toast(r, 'err'); else { inv.toast('Password changed'); setPw({ cur: '', next: '', conf: '' }); } };
  const savePw = async (e) => { e.preventDefault(); const i = passwordIssue(pw.next) || (pw.next !== pw.conf ? 'Passwords do not match.' : null); if (i) return inv.toast(i, 'err'); const r = await changePassword(pw.cur, pw.next); if (r) inv.toast(r, 'err'); else { inv.toast('Password changed'); setPw({ cur: '', next: '', conf: '' }); } };
  const T = (k, label) => <div className="field"><label>{label}</label><input value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>;
  return <><div className="head"><h1>My profile</h1><button className="btn ghost" onClick={() => { logout(); nav('/login'); }}>Logout</button></div>
    <div className="grid g2"><form className="card" onSubmit={saveInfo}><div className="row" style={{ marginBottom: 14 }}>{user.photo ? <img className="avatar" style={{ width: 64, height: 64 }} src={user.photo} alt="" /> : <span className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>{user.name[0]}</span>}<input type="file" accept="image/*" onChange={photo} style={{ maxWidth: 220 }} /></div>
      <div className="form-grid">{T('name', 'Full name')}{T('email', 'Email')}{T('phone', 'Phone number')}{T('business', 'Business name')}{T('gst', 'GST number')}{T('businessAddress', 'Business address')}</div>
      <div className="field"><label>About</label><textarea rows={3} value={f.about} onChange={e => setF({ ...f, about: e.target.value })} /></div>
      <label className="chk"><input type="checkbox" checked={prefs.notifyLow} onChange={e => setPrefs({ ...prefs, notifyLow: e.target.checked })} />Low-stock alerts</label>
      <label className="chk" style={{ margin: '8px 0 14px' }}><input type="checkbox" checked={prefs.notifyExpiry} onChange={e => setPrefs({ ...prefs, notifyExpiry: e.target.checked })} />Expiry alerts</label><button className="btn">Save profile</button></form>
      <form className="card" onSubmit={savePw}><h2 style={{ marginBottom: 12 }}>Change password</h2>
        {[['cur', 'Current password'], ['next', 'New password'], ['conf', 'Confirm new password']].map(([k, l]) => <div className="field" key={k}><label>{l}</label><input type="password" value={pw[k]} onChange={e => setPw({ ...pw, [k]: e.target.value })} /></div>)}<button className="btn">Update password</button></form></div></>;
}
