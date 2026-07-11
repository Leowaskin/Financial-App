// src/App.jsx
import React from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import Layout from '@/Layout.jsx';
import Dashboard from '@/pages/Dashboard.jsx';
import Accounts from '@/pages/Accounts.jsx';
import Transactions from '@/pages/Transactions.jsx';
import Bills from '@/pages/Bills.jsx';
import Goals from '@/pages/Goals.jsx';
import Budget from '@/pages/Budget.jsx';
import Payback from '@/pages/Payback.jsx';

function TheApp() {
    return (
        <Layout>
            <Outlet />
        </Layout>
    );
}

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<TheApp />}>
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="accounts" element={<Accounts />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="bills" element={<Bills />} />
                <Route path="goals" element={<Goals />} />
                <Route path="budget" element={<Budget />} />
                <Route path="payback" element={<Payback />} />
            </Route>
        </Routes>
    );
}