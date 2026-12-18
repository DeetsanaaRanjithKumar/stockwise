import { useInventory } from '../context/InventoryContext';
export default function Notification() { const { toasts } = useInventory();
  return <div className="toasts" aria-live="polite">{toasts.map(t => <div key={t.id} className={`toast ${t.type === 'err' ? 'err' : ''}`}>{t.msg}</div>)}</div>; }
