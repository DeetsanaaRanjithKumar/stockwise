export const num = (v) => (isNaN(parseFloat(v)) ? 0 : parseFloat(v));
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const lineTotals = (items, discountPct = 0, taxPct = 0, priceKey = 'price') => {
  const subtotal = round2(items.reduce((s, i) => s + num(i.qty) * num(i[priceKey]), 0));
  const discount = round2(subtotal * num(discountPct) / 100);
  const tax = round2((subtotal - discount) * num(taxPct) / 100);
  return { subtotal, discount, tax, total: round2(subtotal - discount + tax) };
};
export const stockStatus = (p) => (num(p.qty) <= 0 ? 'out' : num(p.qty) <= num(p.min) ? 'low' : 'in');
export const inventoryValue = (products) => round2(products.reduce((s, p) => s + num(p.qty) * num(p.purchasePrice), 0));
export const daysUntil = (d) => (d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null);
export const monthKey = (d) => new Date(d).toISOString().slice(0, 7);
