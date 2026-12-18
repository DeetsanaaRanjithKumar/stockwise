export const toCSV = (columns, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [columns.map(c => esc(c.label)).join(','), ...rows.map(r => columns.map(c => esc(r[c.key])).join(','))].join('\n');
};
export const downloadCSV = (name, columns, rows) => {
  const blob = new Blob([toCSV(columns, rows)], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}.csv`; a.click(); URL.revokeObjectURL(a.href);
};
// PDF export uses the browser's print dialog ("Save as PDF") with print-only styles.
export const printPage = () => window.print();
