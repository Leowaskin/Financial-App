// src/api/supabaseClient.js

import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase URL and Key are required. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your environment variables.");
}

// Use createBrowserClient for Vite/React apps
export const supabase = createBrowserClient(supabaseUrl, supabaseKey);

const buildEntityApi = (tableName) => ({
  list: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase.from(tableName).select('*').eq('user_id', user.id);
    if (error) console.error(`Error listing ${tableName}:`, error);
    return data || [];
  },
  create: async (recordData) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");
    
    const fullData = { ...recordData, user_id: user.id };
    const { data, error } = await supabase.from(tableName).insert([fullData]).select();
    if (error) console.error(`Error creating ${tableName}:`, error);
    return data;
  },
  update: async (id, updateData) => {
    const { data, error } = await supabase.from(tableName).update(updateData).eq('id', id).select();
    if (error) console.error(`Error updating ${tableName}:`, error);
    return data;
  },
  remove: async (id) => {
    const { error } = await supabase.from(tableName).delete().eq('id', id);
    if (error) console.error(`Error removing ${tableName}:`, error);
    return !error;
  },
});

export const apiClient = {
  entities: {
    Account: buildEntityApi('Account'),
    Transaction: buildEntityApi('Transaction'),
    Bill: buildEntityApi('Bill'),
    Goal: buildEntityApi('Goal'),
    Budget: buildEntityApi('Budget'),
  },
};