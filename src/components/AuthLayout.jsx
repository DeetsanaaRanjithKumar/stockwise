import { useState } from 'react';
import { Boxes, Eye, EyeOff, Lock, AlertCircle, CheckCircle2, Info, ShieldCheck, BarChart3, PackageCheck } from 'lucide-react';

function InventoryArt() {
  const box = (x, y, w, h, teal) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={teal ? '#2dd4bf' : '#ffffff'} fillOpacity={teal ? 0.9 : 0.16} stroke="#ffffff" strokeOpacity={teal ? 0 : 0.4} />
      <rect x={x + w / 2 - 3} y={y} width="6" height={h} fill="#0f2a55" fillOpacity={teal ? 0.25 : 0.35} />
    </g>
  );
  return (
    <svg className="lg-art" viewBox="0 0 480 340" role="img" aria-label="Warehouse shelves with product boxes and a stock analytics card">
      <rect x="20" y="60" width="6" height="250" rx="3" fill="#ffffff" fillOpacity="0.5" />
      <rect x="274" y="60" width="6" height="250" rx="3" fill="#ffffff" fillOpacity="0.5" />
      {[130, 210, 290].map(y => <rect key={y} x="20" y={y} width="260" height="6" rx="3" fill="#ffffff" fillOpacity="0.6" />)}
      {box(40, 92, 44, 38)}{box(92, 106, 32, 24, true)}{box(132, 84, 50, 46)}{box(190, 100, 40, 30)}{box(238, 110, 30, 20)}
      {box(40, 176, 54, 34)}{box(102, 160, 40, 50, true)}{box(150, 182, 36, 28)}{box(194, 170, 60, 40)}
      {box(40, 250, 40, 40)}{box(88, 262, 56, 28)}{box(152, 240, 48, 50)}{box(208, 258, 44, 32, true)}
      <g>
        <rect x="296" y="40" width="168" height="124" rx="14" fill="#ffffff" />
        <text x="312" y="66" fontSize="11" fill="#64748b" fontWeight="600">Stock this week</text>
        <text x="312" y="90" fontSize="20" fill="#0f2a55" fontWeight="700">1,284 units</text>
        {[22, 34, 28, 46, 38, 56, 48].map((h, i) => <rect key={i} x={314 + i * 20} y={152 - h} width="12" height={h} rx="3" fill={i === 5 ? '#14b8a6' : '#c7d6ee'} />)}
      </g>
      <g>
        <rect x="320" y="190" width="144" height="40" rx="10" fill="#ffffff" fillOpacity="0.95" />
        <circle cx="340" cy="210" r="6" fill="#14b8a6" />
        <text x="354" y="214" fontSize="12" fill="#0f2a55" fontWeight="600">Order received</text>
        <rect x="320" y="240" width="144" height="40" rx="10" fill="#ffffff" fillOpacity="0.95" />
        <circle cx="340" cy="260" r="6" fill="#f59e0b" />
        <text x="354" y="264" fontSize="12" fill="#0f2a55" fontWeight="600">3 items low</text>
      </g>
      <rect x="0" y="318" width="480" height="2" fill="#ffffff" fillOpacity="0.25" />
    </svg>
  );
}

/* Shared two-column layout for Signup and Forgot Password */
export default function AuthLayout({ children, wide = false }) {
  return (
    <div className="lg-page">
      <section className="lg-hero" aria-label="About StockWise">
        <div className="lg-brand"><span className="lg-logo"><Boxes size={20} /></span>StockWise</div>
        <div className="lg-hero-body">
          <h1>Manage Your Inventory Smarter</h1>
          <p>Track stock levels, purchases and sales in one place.</p>
          <InventoryArt />
          <ul className="lg-points">
            <li><PackageCheck size={16} /> Live stock tracking</li>
            <li><BarChart3 size={16} /> Sales and stock reports</li>
            <li><ShieldCheck size={16} /> Data stays on your device</li>
          </ul>
        </div>
      </section>
      <section className="lg-panel">
        <div className={`lg-card${wide ? ' lg-card-wide' : ''}`}>
          <div className="lg-card-logo"><Boxes size={24} /></div>
          {children}
        </div>
        <p className="lg-copy">© {new Date().getFullYear()} StockWise Inventory</p>
      </section>
    </div>
  );
}

/* Error / success / info message boxes */
const KINDS = { error: ['lg-alert', AlertCircle, 'alert'], success: ['lg-notice', CheckCircle2, 'status'], info: ['lg-info', Info, 'note'] };
export function AuthAlert({ kind = 'error', children }) {
  const [cls, Icon, role] = KINDS[kind];
  return <div className={cls} role={role}><Icon size={16} /><span>{children}</span></div>;
}

/* Text input with a leading icon */
export function AuthInput({ id, label, icon: Icon, className, ...rest }) {
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      <div className="lg-field"><Icon size={18} className="lg-ico" /><input id={id} {...rest} /></div>
    </div>
  );
}

/* Password input with its own show/hide button */
export function AuthPassword({ id, label = 'Password', value, onChange, placeholder = 'Enter your password', autoComplete = 'new-password', className }) {
  const [show, setShow] = useState(false);
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      <div className="lg-field">
        <Lock size={18} className="lg-ico" />
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} />
        <button type="button" className="lg-eye" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}