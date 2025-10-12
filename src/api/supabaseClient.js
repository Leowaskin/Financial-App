import { createPagesBrowserClient } from '@supabase/auth-helpers-nextjs';

// This creates a "singleton" client that can be used anywhere
export const supabase = createPagesBrowserClient({
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
});

// The rest of your API functions will use this client
const buildEntityApi = (tableName) => ({
    list: async () => { /* ... */ },
    create: async (recordData) => { 
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("User not authenticated");

        const fullData = { ...recordData, user_id: user.id };
        const { data, error } = await supabase.from(tableName).insert([fullData]).select();
        if (error) console.error(`Error creating ${tableName}:`, error);
        return data;
     },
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