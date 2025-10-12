// src/api/supabaseClient.js

import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Replace with your actual Supabase URL and Key
const supabaseUrl = 'https://wpxeewbbjenqkbufzyvg.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndweGVld2JiamVucWtidWZ6eXZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxMTI1NzUsImV4cCI6MjA3NTY4ODU3NX0.2DhDr0Q5A9xExACH7t6_b3mrhP7_0d8cLbC3UjLBCQc';

const supabase = createClient(supabaseUrl, supabaseKey);

// Generic functions for CRUD operations
const buildEntityApi = (tableName) => ({
  // Fetches all records from a table
  list: async () => {
    const { data, error } = await supabase.from(tableName).select('*');
    if (error) console.error(`Error listing ${tableName}:`, error);
    return data || [];
  },
  // Creates a new record
  create: async (recordData) => {
    const { data, error } = await supabase.from(tableName).insert([recordData]).select();
    if (error) console.error(`Error creating ${tableName}:`, error);
    return data;
  },
  // Updates an existing record
  update: async (id, updateData) => {
    const { data, error } = await supabase.from(tableName).update(updateData).eq('id', id).select();
    if (error) console.error(`Error updating ${tableName}:`, error);
    return data;
  },
  // Removes a record
  remove: async (id) => {
    const { error } = await supabase.from(tableName).delete().eq('id', id);
    if (error) console.error(`Error removing ${tableName}:`, error);
    return !error;
  },
});

// We are renaming 'base44' to 'apiClient' for clarity
export const apiClient = {
  entities: {
    Account: buildEntityApi('Account'),
    Transaction: buildEntityApi('Transaction'),
    Bill: buildEntityApi('Bill'),
    Goal: buildEntityApi('Goal'),
    Budget: buildEntityApi('Budget'),
  },
};