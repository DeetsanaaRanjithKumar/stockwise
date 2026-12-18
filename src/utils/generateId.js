export const generateId = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
export const generateSKU = (name = '', existing = []) => {
  const base = (name.replace(/[^a-z0-9]/gi, '').slice(0, 3) || 'PRD').toUpperCase();
  let sku; do { sku = `${base}-${Math.floor(10000 + Math.random() * 90000)}`; } while (existing.includes(sku));
  return sku;
};
export const docNo = (prefix, list) => `${prefix}-${String(list.length + 1).padStart(4, '0')}`;
