// // import { createContext, useContext, useState } from 'react';
// // import { lsGet, lsSet, lsRemove, getAll } from '../utils/localStorage';
// // import { generateId } from '../utils/generateId';
// // const Ctx = createContext(null);
// // export const useAuth = () => useContext(Ctx);
// // const hash = (s) => btoa(unescape(encodeURIComponent('sw::' + s))); // demo only, NOT secure
// // export function AuthProvider({ children }) {
// //   const [user, setUser] = useState(() => lsGet('session', null));
// //   const users = () => getAll('users');
// //   const startSession = (u, remember) => { const { password, ...safe } = u; setUser(safe); lsSet('session', safe); lsSet('remember', remember ? safe.email : ''); };
// //   const signup = (data) => {
// //     if (users().some(u => u.email.toLowerCase() === data.email.toLowerCase())) return 'This email is already registered.';
// //     const u = { id: generateId('usr'), name: data.name, email: data.email, phone: data.phone, password: hash(data.password), createdAt: new Date().toISOString() };
// //     lsSet('users', [...users(), u]); startSession(u, false); return null;
// //   };
// //   const login = (email, password, remember) => {
// //     const u = users().find(x => x.email.toLowerCase() === email.toLowerCase());
// //     if (!u || u.password !== hash(password)) return 'Email or password is incorrect.';
// //     startSession(u, remember); return null;
// //   };
// //   const logout = () => { setUser(null); lsRemove('session'); };
// //   const resetPassword = (email, newPass) => {
// //     const all = users(); if (!all.some(u => u.email.toLowerCase() === email.toLowerCase())) return 'No account found for this email.';
// //     lsSet('users', all.map(u => u.email.toLowerCase() === email.toLowerCase() ? { ...u, password: hash(newPass) } : u)); return null;
// //   };
// //   const updateUser = (patch) => {
// //     const next = { ...user, ...patch }; setUser(next); lsSet('session', next);
// //     lsSet('users', users().map(u => u.id === user.id ? { ...u, ...patch } : u));
// //   };
// //   const changePassword = (current, next) => {
// //     const u = users().find(x => x.id === user.id);
// //     if (!u || u.password !== hash(current)) return 'Current password is incorrect.';
// //     lsSet('users', users().map(x => x.id === user.id ? { ...x, password: hash(next) } : x)); return null;
// //   };
// //   return <Ctx.Provider value={{ user, signup, login, logout, resetPassword, updateUser, changePassword, rememberedEmail: lsGet('remember', '') }}>{children}</Ctx.Provider>;
// // }

// import { createContext, useContext, useState } from 'react';
// import { lsGet, lsSet, lsRemove, getAll, initUserStore, migrateLegacyData } from '../utils/localStorage'; // NEW
// import { generateId } from '../utils/generateId';
// const Ctx = createContext(null);
// export const useAuth = () => useContext(Ctx);
// const hash = (s) => btoa(unescape(encodeURIComponent('sw::' + s))); // demo only, NOT secure
// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(() => { migrateLegacyData(); return lsGet('session', null); }); // NEW
//   const users = () => getAll('users');
//   const startSession = (u, remember) => { const { password, ...safe } = u; setUser(safe); lsSet('session', safe); lsSet('remember', remember ? safe.email : ''); };
//   const signup = (data) => {
//     if (users().some(u => u.email.toLowerCase() === data.email.toLowerCase())) return 'This email is already registered.';
//     const u = { id: generateId('usr'), name: data.name, email: data.email, phone: data.phone, password: hash(data.password), createdAt: new Date().toISOString() };
//     lsSet('users', [...users(), u]);
//     initUserStore(u.id);                                   // NEW: fresh empty inventory + default settings
//     startSession(u, false); return null;
//   };
//   const login = (email, password, remember) => {
//     const u = users().find(x => x.email.toLowerCase() === email.toLowerCase());
//     if (!u || u.password !== hash(password)) return 'Email or password is incorrect.';
//     startSession(u, remember); return null;
//   };
//   const logout = () => { setUser(null); lsRemove('session'); };
//   const resetPassword = (email, newPass) => {
//     const all = users(); if (!all.some(u => u.email.toLowerCase() === email.toLowerCase())) return 'No account found for this email.';
//     lsSet('users', all.map(u => u.email.toLowerCase() === email.toLowerCase() ? { ...u, password: hash(newPass) } : u)); return null;
//   };
//   const updateUser = (patch) => {
//     const next = { ...user, ...patch }; setUser(next); lsSet('session', next);
//     lsSet('users', users().map(u => u.id === user.id ? { ...u, ...patch } : u));
//   };
//   const changePassword = (current, next) => {
//     const u = users().find(x => x.id === user.id);
//     if (!u || u.password !== hash(current)) return 'Current password is incorrect.';
//     lsSet('users', users().map(x => x.id === user.id ? { ...x, password: hash(next) } : x)); return null;
//   };
//   return <Ctx.Provider value={{ user, signup, login, logout, resetPassword, updateUser, changePassword, rememberedEmail: lsGet('remember', '') }}>{children}</Ctx.Provider>;
// }

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { dbGet, dbSet } from '../utils/db';
import { lsGet, lsSet } from '../utils/localStorage';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// Builds the app's user object from the Supabase user + the saved profile (photo, business, etc.)
const buildUser = async (su) => {
  const p = await dbGet('profile', {});
  const profile = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  return { id: su.id, email: su.email, name: su.user_metadata?.name || '', phone: su.user_metadata?.phone || '', ...profile };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(() => window.location.hash.includes('type=recovery'));

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session && alive) setUser(await buildUser(data.session.user));
      if (alive) setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setUser(null);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signup = async ({ name, email, phone, password }) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name, phone } } });
    if (error) return error.message;
    if (!data.session) return 'Account created. Check your email to confirm it, then sign in.';
    setUser(await buildUser(data.user));
    return null;
  };

  const login = async (email, password, remember) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return /invalid login/i.test(error.message) ? 'Email or password is incorrect.' : error.message;
    lsSet('remember', remember ? email : '');
    setUser(await buildUser(data.user));
    return null;
  };

  const logout = () => { setUser(null); supabase.auth.signOut(); };

  // Forgot password: sends a real email with a reset link that returns to /forgot-password
  const requestReset = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/forgot-password` });
    return error ? error.message : null;
  };
  const setNewPassword = async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return error.message;
    setRecovery(false);
    await supabase.auth.signOut();
    return null;
  };

  // Profile fields (photo, business, etc.) are saved in the user's own user_data row. Email can't be changed here.
  const updateUser = (patch) => {
    const { email: _ignored, ...rest } = patch;
    const next = { ...user, ...rest };
    setUser(next);
    const { id, email, ...profile } = next;
    dbSet(id, 'profile', profile);
  };

  const changePassword = async (current, next) => {
    const { error: bad } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
    if (bad) return 'Current password is incorrect.';
    const { error } = await supabase.auth.updateUser({ password: next });
    return error ? error.message : null;
  };

  return <Ctx.Provider value={{ user, ready, recovery, signup, login, logout, requestReset, setNewPassword, updateUser, changePassword, rememberedEmail: lsGet('remember', '') }}>{children}</Ctx.Provider>;
}