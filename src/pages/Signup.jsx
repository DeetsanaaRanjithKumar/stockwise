// // import { useState } from 'react';
// // import { Link, useNavigate } from 'react-router-dom';
// // import { useAuth } from '../context/AuthContext';
// // import { isEmail, isPhone, passwordIssue, required } from '../utils/validation';
// // import { AuthShell, PasswordInput } from './Login';
// // export default function Signup() {
// //   const { signup } = useAuth(); const nav = useNavigate();
// //   const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false }); const [err, setErr] = useState('');
// //   const set = (k) => (v) => setF(s => ({ ...s, [k]: v }));
// //   const submit = (e) => { e.preventDefault();
// //     const issue = !required(f.name) ? 'Enter your full name.' : !isEmail(f.email) ? 'Enter a valid email address.' : !isPhone(f.phone) ? 'Enter a valid phone number.' : passwordIssue(f.password) || (f.password !== f.confirm ? 'Passwords do not match.' : !f.terms ? 'Accept the terms to continue.' : null);
// //     if (issue) return setErr(issue); const r = signup(f); if (r) setErr(r); else nav('/'); };
// //   return <AuthShell title="Create account" sub="Set up your inventory workspace."><form onSubmit={submit}>
// //     {err && <div className="alert" role="alert">{err}</div>}
// //     <div className="field"><label>Full name</label><input value={f.name} onChange={e => set('name')(e.target.value)} /></div>
// //     <div className="field"><label>Email address</label><input value={f.email} onChange={e => set('email')(e.target.value)} /></div>
// //     <div className="field"><label>Phone number</label><input value={f.phone} onChange={e => set('phone')(e.target.value)} /></div>
// //     <PasswordInput id="p1" value={f.password} onChange={set('password')} /><PasswordInput id="p2" label="Confirm password" value={f.confirm} onChange={set('confirm')} />
// //     <label className="chk" style={{ marginBottom: 14 }}><input type="checkbox" checked={f.terms} onChange={e => set('terms')(e.target.checked)} />I accept the terms and conditions</label>
// //     <button className="btn" style={{ width: '100%' }}>Create account</button><p style={{ textAlign: 'center' }}>Have an account? <Link to="/login">Sign in</Link></p></form></AuthShell>;
// // }

// import { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { isEmail, isPhone, passwordIssue, required } from '../utils/validation';
// import { AuthShell, PasswordInput } from './Login';

// export default function Signup() {
//   const { signup } = useAuth();
//   const nav = useNavigate();
//   const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false });
//   const [err, setErr] = useState('');
//   const [notice, setNotice] = useState('');
//   const [busy, setBusy] = useState(false);
//   const set = (k) => (v) => setF(s => ({ ...s, [k]: v }));

//   const submit = async (e) => {
//     e.preventDefault();
//     setNotice('');
//     const issue = !required(f.name) ? 'Enter your full name.'
//       : !isEmail(f.email) ? 'Enter a valid email address.'
//       : !isPhone(f.phone) ? 'Enter a valid phone number.'
//       : passwordIssue(f.password) || (f.password !== f.confirm ? 'Passwords do not match.' : !f.terms ? 'Accept the terms to continue.' : null);
//     if (issue) return setErr(issue);

//     setErr('');
//     setBusy(true);
//     const r = await signup(f);            // returns null on success, or a message
//     setBusy(false);

//     if (!r) return nav('/');              // signed up and logged in
//     if (r.startsWith('Account created')) setNotice(r);   // email confirmation is on: not an error
//     else setErr(r);
//   };

//   return (
//     <AuthShell title="Create account" sub="Set up your inventory workspace.">
//       <form onSubmit={submit}>
//         {err && <div className="alert" role="alert">{err}</div>}
//         {notice && <div role="status" style={{ background: '#dff3ea', color: '#1f8a5b', padding: '8px 10px', borderRadius: 8, marginBottom: 12 }}>{notice}</div>}
//         <div className="field"><label>Full name</label><input value={f.name} onChange={e => set('name')(e.target.value)} /></div>
//         <div className="field"><label>Email address</label><input value={f.email} onChange={e => set('email')(e.target.value)} /></div>
//         <div className="field"><label>Phone number</label><input value={f.phone} onChange={e => set('phone')(e.target.value)} /></div>
//         <PasswordInput id="p1" value={f.password} onChange={set('password')} />
//         <PasswordInput id="p2" label="Confirm password" value={f.confirm} onChange={set('confirm')} />
//         <label className="chk" style={{ marginBottom: 14 }}>
//           <input type="checkbox" checked={f.terms} onChange={e => set('terms')(e.target.checked)} />I accept the terms and conditions
//         </label>
//         <button className="btn" style={{ width: '100%' }} disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
//         <p style={{ textAlign: 'center' }}>Have an account? <Link to="/login">Sign in</Link></p>
//       </form>
//     </AuthShell>
//   );
// }


import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, UserPlus } from 'lucide-react';
import AuthLayout, { AuthAlert, AuthInput, AuthPassword } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { isEmail, isPhone, passwordIssue, required } from '../utils/validation';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false });
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF(s => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setNotice('');
    const issue = !required(f.name) ? 'Enter your full name.'
      : !isEmail(f.email) ? 'Enter a valid email address.'
      : !isPhone(f.phone) ? 'Enter a valid phone number.'
      : passwordIssue(f.password) || (f.password !== f.confirm ? 'Passwords do not match.' : !f.terms ? 'Accept the terms to continue.' : null);
    if (issue) return setErr(issue);

    setErr('');
    setBusy(true);
    const r = await signup(f);            // null on success, or a message
    setBusy(false);

    if (!r) return nav('/');
    if (r.startsWith('Account created')) setNotice(r);   // email confirmation is on: not an error
    else setErr(r);
  };

  return (
    <AuthLayout wide>
      <h2>Create account</h2>
      <p className="lg-sub">Set up your inventory workspace.</p>

      <form onSubmit={submit} noValidate>
        {err && <AuthAlert kind="error">{err}</AuthAlert>}
        {notice && <AuthAlert kind="success">{notice}</AuthAlert>}

        <div className="lg-grid2">
          <AuthInput id="su-name" label="Full name" icon={User} value={f.name} onChange={e => set('name')(e.target.value)} placeholder="Your full name" autoComplete="name" />
          <AuthInput id="su-phone" label="Phone number" icon={Phone} value={f.phone} onChange={e => set('phone')(e.target.value)} placeholder="Phone number" autoComplete="tel" />
        </div>
        <AuthInput id="su-email" label="Email address" icon={Mail} type="email" value={f.email} onChange={e => set('email')(e.target.value)} placeholder="you@company.com" autoComplete="username" />
        <div className="lg-grid2">
          <AuthPassword id="su-p1" value={f.password} onChange={set('password')} placeholder="Create password" />
          <AuthPassword id="su-p2" label="Confirm password" value={f.confirm} onChange={set('confirm')} placeholder="Repeat password" />
        </div>

        <label className="lg-check"><input type="checkbox" checked={f.terms} onChange={e => set('terms')(e.target.checked)} />I accept the terms and conditions</label>

        <button className="lg-btn" disabled={busy}>
          {busy ? <><span className="lg-spin" aria-hidden="true" />Creating account…</> : <><UserPlus size={18} />Create Account</>}
        </button>
      </form>

      <p className="lg-alt">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}