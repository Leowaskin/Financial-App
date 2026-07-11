// src/api/apiClient.js

// Generate a random ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Delay to simulate network request and show loading states
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

const buildEntityApi = (tableName) => ({
  list: async (sortBy = null) => {
    await delay();
    const data = JSON.parse(localStorage.getItem(tableName) || '[]');
    
    if (sortBy) {
      const isDesc = sortBy.startsWith('-');
      const field = isDesc ? sortBy.slice(1) : sortBy;
      data.sort((a, b) => {
        if (a[field] < b[field]) return isDesc ? 1 : -1;
        if (a[field] > b[field]) return isDesc ? -1 : 1;
        return 0;
      });
    }
    
    return data;
  },
  
  create: async (recordData) => {
    await delay();
    const data = JSON.parse(localStorage.getItem(tableName) || '[]');
    const newRecord = { ...recordData, id: generateId(), created_at: new Date().toISOString() };
    data.push(newRecord);
    localStorage.setItem(tableName, JSON.stringify(data));
    return [newRecord]; // Return as array to match Supabase .select() response
  },
  
  update: async (id, updateData) => {
    await delay();
    const data = JSON.parse(localStorage.getItem(tableName) || '[]');
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
      console.error(`Record not found in ${tableName} with id ${id}`);
      return null;
    }
    
    const updatedRecord = { ...data[index], ...updateData, updated_at: new Date().toISOString() };
    data[index] = updatedRecord;
    localStorage.setItem(tableName, JSON.stringify(data));
    return [updatedRecord];
  },
  
  remove: async (id) => {
    await delay();
    let data = JSON.parse(localStorage.getItem(tableName) || '[]');
    const initialLength = data.length;
    data = data.filter(item => item.id !== id);
    localStorage.setItem(tableName, JSON.stringify(data));
    return data.length !== initialLength;
  },
});

export const apiClient = {
  entities: {
    Account: buildEntityApi('Account'),
    Transaction: buildEntityApi('Transaction'),
    Bill: buildEntityApi('Bill'),
    Goal: buildEntityApi('Goal'),
    Budget: buildEntityApi('Budget'),
    Payback: buildEntityApi('Payback'), // New entity
  },
};
