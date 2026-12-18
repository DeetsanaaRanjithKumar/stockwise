const P = 'sw_';
export const lsGet = (key, fallback) => {
  try { const raw = localStorage.getItem(P + key); if (raw === null) return fallback; const v = JSON.parse(raw); return v ?? fallback; }
  catch { return fallback; }
};
export const lsSet = (key, value) => {
  try { localStorage.setItem(P + key, JSON.stringify(value)); return true; }
  catch (e) { console.error('Storage error', e); return false; }
};
export const lsRemove = (key) => localStorage.removeItem(P + key);
// CRUD helpers for array collections
export const getAll = (key) => { const v = lsGet(key, []); return Array.isArray(v) ? v : []; };
export const addItem = (key, item) => { const all = getAll(key); lsSet(key, [...all, item]); return item; };
export const updateItem = (key, id, patch) => lsSet(key, getAll(key).map(i => i.id === id ? { ...i, ...patch } : i));
export const deleteItem = (key, id) => lsSet(key, getAll(key).filter(i => i.id !== id));

// ===== Per-user storage: inventory_user_<userId>_<collection> =====
export const DEFAULT_SETTINGS = { theme: 'light', currency: 'INR', dateFormat: 'DD/MM/YYYY', business: '', expiryDays: 30, notify: true };
export const USER_COLLECTIONS = ['products', 'categories', 'suppliers', 'customers', 'purchases', 'sales', 'stock', 'activity'];
const USER_EXTRAS = ['settings', 'readNotifs', 'dismissedNotifs', 'notifStamps'];

export const userKey = (uid, name) => `inventory_user_${uid}_${name}`;
export const uGet = (uid, name, fallback) => {
  try { const raw = localStorage.getItem(userKey(uid, name)); if (raw === null) return fallback; const v = JSON.parse(raw); return v ?? fallback; }
  catch { return fallback; }
};
export const uSet = (uid, name, value) => {
  try { localStorage.setItem(userKey(uid, name), JSON.stringify(value)); return true; }
  catch (e) { console.error('Storage error', e); return false; }
};
// Creates empty collections and default settings for a new account (never overwrites existing keys)
export const initUserStore = (uid) => {
  USER_COLLECTIONS.forEach(n => { if (localStorage.getItem(userKey(uid, n)) === null) uSet(uid, n, []); });
  if (localStorage.getItem(userKey(uid, 'settings')) === null) uSet(uid, 'settings', DEFAULT_SETTINGS);
  ['readNotifs', 'dismissedNotifs'].forEach(n => { if (localStorage.getItem(userKey(uid, n)) === null) uSet(uid, n, []); });
  if (localStorage.getItem(userKey(uid, 'notifStamps')) === null) uSet(uid, 'notifStamps', {});
};
// One-time: copies the old shared data (sw_products ...) to the earliest registered account.
// The old keys are NOT deleted. Runs once, guarded by a flag.
export const migrateLegacyData = () => {
  if (lsGet('legacyMigrated', false)) return;
  const users = getAll('users');
  const names = [...USER_COLLECTIONS, ...USER_EXTRAS];
  const hasLegacy = names.some(n => localStorage.getItem('sw_' + n) !== null);
  if (hasLegacy && users.length === 0) return;               // wait until an account exists
  if (hasLegacy) {
    const owner = users[0].id;
    names.forEach(n => {
      const raw = localStorage.getItem('sw_' + n);
      if (raw !== null && localStorage.getItem(userKey(owner, n)) === null) localStorage.setItem(userKey(owner, n), raw);
    });
  }
  lsSet('legacyMigrated', true);
};