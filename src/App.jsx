// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/api/supabaseClient.js';
import Layout from '@/Layout.jsx';
import Dashboard from '@/pages/Dashboard.jsx'; // Add this line
import Accounts from '@/pages/Accounts.jsx';
import Transactions from '@/pages/Transactions.jsx';
import Bills from '@/pages/Bills.jsx';
import Goals from '@/pages/Goals.jsx';
import Budgets from '@/pages/Budgets.jsx';
// ... import all your page components

// Your main app with all its routes
function TheApp() {
    return (
        <Layout>
            <Outlet />
        </Layout>
    );
}

// The main App component that handles authentication
export default function App() {
    const [session, setSession] = useState(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100">
                <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
                     <h1 className="text-3xl font-bold text-center mb-6">FinanceFlow</h1>
                     <Auth supabaseClient={supabase} appearance={{ theme: ThemeSupa }} providers={[]} />
                </div>
            </div>
        )
    } else {
        return (
            <Routes>
                <Route path="/" element={<TheApp />}>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="accounts" element={<Accounts />} />
                    <Route path="transactions" element={<Transactions />} />
                    <Route path="bills" element={<Bills />} />
                    <Route path="goals" element={<Goals />} />
                    <Route path="budgets" element={<Budgets />} />
                    {/* ... add all your other routes here ... */}
                </Route>
            </Routes>
        );
    }
}