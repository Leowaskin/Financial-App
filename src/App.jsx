// src/App.jsx

import React from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import Layout from '@/Layout.jsx';
import Dashboard from '@/pages/Dashboard.jsx';
import Accounts from '@/pages/Accounts.jsx';
import Transactions from '@/pages/Transactions.jsx';
import Budget from '@/pages/Budget.jsx';
import Goals from '@/pages/Goals.jsx';
import Bills from '@/pages/Bills.jsx';

function AppLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="budget" element={<Budget />} />
        <Route path="goals" element={<Goals />} />
        <Route path="bills" element={<Bills />} />
      </Route>
    </Routes>
  );
}

export default App;