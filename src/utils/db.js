import { supabase } from '../lib/supabaseClient';

// Loads every collection for the logged-in user in one request. Returns null if the request fails.
export const dbGetAll = async () => {
  const { data, error } = await supabase.from('user_data').select('name,value');
  if (error) { console.error('Load failed:', error); return null; }
  return Object.fromEntries(data.map(r => [r.name, r.value]));
};

export const dbGet = async (name, fallback) => {
  const { data, error } = await supabase.from('user_data').select('value').eq('name', name).maybeSingle();
  if (error) { console.error(error); return fallback; }
  return data?.value ?? fallback;
};

export const dbSet = async (userId, name, value) => {
  const { error } = await supabase.from('user_data').upsert({ user_id: userId, name, value }, { onConflict: 'user_id,name' });
  if (error) console.error('Save failed:', name, error);
  return !error;
};