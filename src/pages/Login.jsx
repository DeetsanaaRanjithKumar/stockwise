import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Boxes, Mail, Lock, Eye, EyeOff, LogIn, AlertCircle, ShieldCheck, BarChart3, PackageCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isEmail } from '../utils/validation';

/* ---- Shared by Signup / ForgotPassword (unchanged) ---- */
export function AuthShell({ title, sub, children }) {
  return <div className="auth"><div className="auth-side"><h1>Know what's on your shelves, always.</h1><p>Track stock, purchases and sales in one place. Everything stays in your browser.</p></div>
    <div className="auth-form"><div className="box"><h1>{title}</h1><p style={{ color: 'var(--muted)', marginBottom: 18 }}>{sub}</p>{children}</div></div></div>;
}
export function PasswordInput({ value, onChange, id, label = 'Password' }) {
  const [show, setShow] = useState(false);
  return <div className="field"><label htmlFor={id}>{label}</label><div className="pw"><input id={id} type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} autoComplete="off" />
    <button type="button" onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'}</button></div></div>;
}

/* ---- Inventory illustration (inline SVG, no image files needed) ---- */
function InventoryArt() {
  const box = (x, y, w, h, teal) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={teal ? '#2dd4bf' : '#ffffff'} fillOpacity={teal ? 0.9 : 0.16} stroke="#ffffff" strokeOpacity={teal ? 0 : 0.4} />
      <rect x={x + w / 2 - 3} y={y} width="6" height={h} fill="#0f2a55" fillOpacity={teal ? 0.25 : 0.35} />
    </g>
  );
  return (
    <svg className="lg-art" viewBox="0 0 480 340" role="img" aria-label="Warehouse shelves with product boxes and a stock analytics card">
      {/* shelf frame */}
      <rect x="20" y="60" width="6" height="250" rx="3" fill="#ffffff" fillOpacity="0.5" />
      <rect x="274" y="60" width="6" height="250" rx="3" fill="#ffffff" fillOpacity="0.5" />
      {[130, 210, 290].map(y => <rect key={y} x="20" y={y} width="260" height="6" rx="3" fill="#ffffff" fillOpacity="0.6" />)}
      {/* shelf 1 */}{box(40, 92, 44, 38)}{box(92, 106, 32, 24, true)}{box(132, 84, 50, 46)}{box(190, 100, 40, 30)}{box(238, 110, 30, 20)}
      {/* shelf 2 */}{box(40, 176, 54, 34)}{box(102, 160, 40, 50, true)}{box(150, 182, 36, 28)}{box(194, 170, 60, 40)}
      {/* shelf 3 */}{box(40, 250, 40, 40)}{box(88, 262, 56, 28)}{box(152, 240, 48, 50)}{box(208, 258, 44, 32, true)}
      {/* analytics card */}
      <g>
        <rect x="296" y="40" width="168" height="124" rx="14" fill="#ffffff" />
        <text x="312" y="66" fontSize="11" fill="#64748b" fontWeight="600">Stock this week</text>
        <text x="312" y="90" fontSize="20" fill="#0f2a55" fontWeight="700">1,284 units</text>
        {[22, 34, 28, 46, 38, 56, 48].map((h, i) => <rect key={i} x={314 + i * 20} y={152 - h} width="12" height={h} rx="3" fill={i === 5 ? '#14b8a6' : '#c7d6ee'} />)}
      </g>
      {/* status chips */}
      <g>
        <rect x="320" y="190" width="144" height="40" rx="10" fill="#ffffff" fillOpacity="0.95" />
        <circle cx="340" cy="210" r="6" fill="#14b8a6" />
        <text x="354" y="214" fontSize="12" fill="#0f2a55" fontWeight="600">Order received</text>
        <rect x="320" y="240" width="144" height="40" rx="10" fill="#ffffff" fillOpacity="0.95" />
        <circle cx="340" cy="260" r="6" fill="#f59e0b" />
        <text x="354" y="264" fontSize="12" fill="#0f2a55" fontWeight="600">3 items low</text>
      </g>
      {/* floor line */}
      <rect x="0" y="318" width="480" height="2" fill="#ffffff" fillOpacity="0.25" />
    </svg>
  );
}

export default function Login() {
  const { user, login, rememberedEmail } = useAuth(); const nav = useNavigate();
  const [email, setEmail] = useState(rememberedEmail); const [pw, setPw] = useState(''); const [rem, setRem] = useState(!!rememberedEmail);
  const [err, setErr] = useState(''); const [show, setShow] = useState(false);
  if (user) return <Navigate to="/" replace />;

  // const submit = (e) => { e.preventDefault();
  //   if (!isEmail(email)) return setErr('Enter a valid email address.'); if (!pw) return setErr('Enter your password.');
  //   const r = login(email, pw, rem); if (r) setErr(r); else nav('/'); };

  const submit = async (e) => { e.preventDefault();
  if (!isEmail(email)) return setErr('Enter a valid email address.'); if (!pw) return setErr('Enter your password.');
  const r = await login(email, pw, rem); if (r) setErr(r); else nav('/'); };
  
  return (
    <div className="lg-page">
      <section className="lg-hero" aria-label="About StockWise">
        <div className="lg-brand"><span className="lg-logo"><Boxes size={20} /></span>StockWise</div>
        <div className="lg-hero-body">
          <h1>Manage Your Inventory Smarter</h1>
          <p>Track stock levels, purchases and sales in real time, and get alerts before items run out.</p>
          <InventoryArt />
          <ul className="lg-points">
            <li><PackageCheck size={16} /> Live stock tracking</li>
            <li><BarChart3 size={16} /> Sales and stock reports</li>
            <li><ShieldCheck size={16} /> Data stays on your device</li>
          </ul>
        </div>
      </section>

      <section className="lg-panel">
        <div className="lg-card">
          <div className="lg-card-logo"><Boxes size={24} /></div>
          <h2>Welcome Back</h2>
          <p className="lg-sub">Sign in to manage your inventory.</p>

          <form onSubmit={submit} noValidate>
            {err && <div className="lg-alert" role="alert"><AlertCircle size={16} />{err}</div>}

            <label htmlFor="lg-email">Email address</label>
            <div className="lg-field">
              <Mail size={18} className="lg-ico" />
              <input id="lg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="username" />
            </div>

            <label htmlFor="lg-pw">Password</label>
            <div className="lg-field">
              <Lock size={18} className="lg-ico" />
              <input id="lg-pw" type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
              <button type="button" className="lg-eye" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="lg-row">
              <label className="lg-check"><input type="checkbox" checked={rem} onChange={e => setRem(e.target.checked)} />Remember me</label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button className="lg-btn"><LogIn size={18} />Sign In</button>
          </form>

          <p className="lg-alt">New to StockWise? <Link to="/signup">Create an account</Link></p>
        </div>
        <p className="lg-copy">© {new Date().getFullYear()} StockWise Inventory</p>
      </section>
    </div>
  );
}