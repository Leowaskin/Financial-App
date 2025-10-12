// src/api/supabaseClient.js

import { createClient } from '@supabase/supabase-js';

// Read the variables from the hosting environment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Error handling in case the variables are missing
if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase URL and Key are required. Make sure to set them in your environment variables.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

// The rest of the file remains the same...
const buildEntityApi = (tableName) => ({
  list: async () => { /* ... */ },
  create: async (recordData) => { /* ... */ },
  update: async (id, updateData) => { /* ... */ },
  remove: async (id) => { /* ... */ },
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