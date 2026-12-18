// export default function DashboardCard({ label, value, tone }) {
//   return <div className="card stat"><div className="l">{label}</div><div className="v" style={tone ? { color: `var(--${tone})` } : null}>{value}</div></div>;
// }
export default function DashboardCard({ label, value, tone = 'blue', icon: Icon, hint }) {
  return (
    <div className={`dash-card tone-${tone}`}>
      <div className="dash-card-top">
        <span className="dash-card-label">{label}</span>
        {Icon && <span className="dash-card-icon"><Icon size={18} /></span>}
      </div>
      <div className="dash-card-value">{value}</div>
      {hint && <div className="dash-card-hint">{hint}</div>}
    </div>
  );
}