export default function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  return <input aria-label="Search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ maxWidth: 280 }} />;
}
