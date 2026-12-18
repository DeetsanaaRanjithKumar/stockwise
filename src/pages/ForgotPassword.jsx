// // import { useState } from 'react';
// // import { Link } from 'react-router-dom';
// // import { useAuth } from '../context/AuthContext';
// // import { getAll } from '../utils/localStorage';
// // import { isEmail, passwordIssue } from '../utils/validation';
// // import { AuthShell, PasswordInput } from './Login';
// // // Demo flow: a 6-digit code is shown on screen (no email service exists in a frontend-only app).
// // export default function ForgotPassword() {
// //   const { resetPassword } = useAuth(); const [step, setStep] = useState(1); const [email, setEmail] = useState(''); const [code, setCode] = useState(''); const [entered, setEntered] = useState('');
// //   const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState(false);
// //   const send = (e) => { e.preventDefault(); if (!isEmail(email)) return setErr('Enter a valid email address.');
// //     if (!getAll('users').some(u => u.email.toLowerCase() === email.toLowerCase())) return setErr('No account found for this email.');
// //     setCode(String(Math.floor(100000 + Math.random() * 900000))); setErr(''); setStep(2); };
// //   const verify = (e) => { e.preventDefault(); if (entered !== code) return setErr('That code is not correct.'); setErr(''); setStep(3); };
// //   const reset = (e) => { e.preventDefault(); const i = passwordIssue(pw); if (i) return setErr(i); const r = resetPassword(email, pw); if (r) setErr(r); else setDone(true); };
// //   if (done) return <AuthShell title="Password updated" sub="You can sign in with your new password."><Link className="btn" to="/login">Go to sign in</Link></AuthShell>;
// //   return <AuthShell title="Reset password" sub="Verify your email to set a new password.">
// //     {err && <div className="alert" role="alert">{err}</div>}
// //     {step === 1 && <form onSubmit={send}><div className="field"><label>Registered email</label><input value={email} onChange={e => setEmail(e.target.value)} /></div><button className="btn">Send code</button></form>}
// //     {step === 2 && <form onSubmit={verify}><p className="badge warn">Demo code: {code}</p><div className="field" style={{ marginTop: 10 }}><label>Verification code</label><input value={entered} onChange={e => setEntered(e.target.value)} /></div><button className="btn">Verify</button></form>}
// //     {step === 3 && <form onSubmit={reset}><PasswordInput id="np" label="New password" value={pw} onChange={setPw} /><button className="btn">Save new password</button></form>}
// //     <p><Link to="/login">Back to sign in</Link></p></AuthShell>;
// // }

// import { useState } from 'react';
// import { Link } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { isEmail, passwordIssue } from '../utils/validation';
// import { AuthShell, PasswordInput } from './Login';

// export default function ForgotPassword() {
//   const { requestReset, setNewPassword, recovery } = useAuth();
//   const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
//   const [sent, setSent] = useState(false); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);

//   const send = async (e) => { e.preventDefault();
//     if (!isEmail(email)) return setErr('Enter a valid email address.');
//     setBusy(true); const r = await requestReset(email); setBusy(false);
//     if (r) setErr(r); else { setErr(''); setSent(true); } };
//   const reset = async (e) => { e.preventDefault();
//     const i = passwordIssue(pw); if (i) return setErr(i);
//     setBusy(true); const r = await setNewPassword(pw); setBusy(false);
//     if (r) setErr(r); else setDone(true); };

//   if (done) return <AuthShell title="Password updated" sub="You can sign in with your new password."><Link className="btn" to="/login">Go to sign in</Link></AuthShell>;
//   if (recovery) return <AuthShell title="Set a new password" sub="Choose a new password for your account.">
//     {err && <div className="alert" role="alert">{err}</div>}
//     <form onSubmit={reset}><PasswordInput id="np" label="New password" value={pw} onChange={setPw} /><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button></form></AuthShell>;
//   if (sent) return <AuthShell title="Check your email" sub={`We sent a reset link to ${email}. Open it to choose a new password.`}><Link to="/login">Back to sign in</Link></AuthShell>;
//   return <AuthShell title="Reset password" sub="Enter your email and we will send you a reset link.">
//     {err && <div className="alert" role="alert">{err}</div>}
//     <form onSubmit={send}><div className="field"><label>Registered email</label><input value={email} onChange={e => setEmail(e.target.value)} /></div><button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button></form>
//     <p><Link to="/login">Back to sign in</Link></p></AuthShell>;
// }


import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import AuthLayout, { AuthAlert, AuthInput, AuthPassword } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { isEmail, passwordIssue } from '../utils/validation';

export default function ForgotPassword() {
  const { requestReset, setNewPassword, recovery } = useAuth();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  // Step 1: ask Supabase to email a reset link
  const send = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!isEmail(email)) return setErr('Enter a valid email address.');
    setBusy(true);
    const r = await requestReset(email);
    setBusy(false);
    if (r) setErr(r); else { setErr(''); setSent(true); }
  };

  // Step 2 (after opening the email link): save the new password
  const reset = async (e) => {
    e.preventDefault();
    if (busy) return;
    const i = passwordIssue(pw);
    if (i) return setErr(i);
    setBusy(true);
    const r = await setNewPassword(pw);
    setBusy(false);
    if (r) setErr(r); else setDone(true);
  };

  const spin = (text) => <><span className="lg-spin" aria-hidden="true" />{text}</>;

  // Which screen to show (same order as before: done, new password, email sent, enter email)
  const stage = done ? 'done' : recovery ? 'newpw' : sent ? 'sent' : 'email';
  const heading = {
    email: ['Forgot Your Password?', 'Enter your registered email address to recover access to your account.'],
    newpw: ['Set a new password', 'Choose a new password for your account.'],
    sent: ['Check your email', `We sent a reset link to ${email}. Open it to choose a new password.`],
    done: ['Password updated', 'You can sign in with your new password.'],
  }[stage];

  return (
    <AuthLayout>
      <h2>{heading[0]}</h2>
      <p className="lg-sub">{heading[1]}</p>

      {err && <AuthAlert kind="error">{err}</AuthAlert>}

      {stage === 'email' && (
        <form onSubmit={send} noValidate>
          <AuthInput id="fp-email" label="Registered email" icon={Mail} type="email" value={email}
            onChange={e => { setEmail(e.target.value); setErr(''); }} placeholder="you@company.com" autoComplete="username" autoFocus />
          <button className="lg-btn" disabled={busy}>{busy ? spin('Sending…') : 'Reset Password'}</button>
        </form>
      )}

      {stage === 'newpw' && (
        <form onSubmit={reset} noValidate>
          <AuthPassword id="fp-np" label="New password" value={pw} onChange={v => { setPw(v); setErr(''); }} placeholder="Enter new password" />
          <button className="lg-btn" disabled={busy}>{busy ? spin('Saving…') : <><KeyRound size={18} />Save new password</>}</button>
        </form>
      )}

      {stage === 'sent' && <AuthAlert kind="success">Reset link sent. If you do not see it, check your spam folder.</AuthAlert>}

      {stage === 'done' && <Link className="lg-btn lg-btn-link" to="/login">Go to Sign In</Link>}

      {stage !== 'done' && <Link to="/login" className="lg-back"><ArrowLeft size={16} />Back to Sign In</Link>}
    </AuthLayout>
  );
}