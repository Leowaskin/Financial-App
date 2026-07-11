// src/pages/Dashboard.jsx

import React from "react";
import { apiClient } from "@/api/apiClient.js"; // Corrected path
import { useQuery } from "@tanstack/react-query";
import { Wallet, TrendingDown, TrendingUp, PiggyBank } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { fetchRates, convertCurrency } from "@/lib/currency.js";

import AccountCard from "@/components/dashboard/AccountCard.jsx";
import StatCard from "@/components/dashboard/StatCard.jsx";
import SpendingChart from "@/components/dashboard/SpendingChart.jsx";
import UpcomingBills from "@/components/dashboard/UpcomingBills.jsx";
import GoalProgress from "@/components/dashboard/GoalProgress.jsx";

export default function Dashboard() {
  const { data: accounts = [], isLoading: accountsLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiClient.entities.Account.list(),
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiClient.entities.Transaction.list('-date'),
  });

  const { data: bills = [] } = useQuery({
    queryKey: ['bills'],
    queryFn: () => apiClient.entities.Bill.list('due_date'),
  });

  const { data: goals = [] } = useQuery({
    queryKey: ['goals'],
    queryFn: () => apiClient.entities.Goal.list(),
  });

  const { data: rates = null } = useQuery({
    queryKey: ['rates'],
    queryFn: () => fetchRates('USD'),
  });

  const getConvertedAmount = (amount, currency) => {
    return convertCurrency(amount, currency || 'USD', 'USD', rates);
  };

  const totalBalance = accounts.reduce((sum, acc) => {
    const val = getConvertedAmount(acc.balance, acc.currency);
    if (acc.type === 'credit_card' || acc.type === 'loan') {
      return sum - val;
    }
    return sum + val;
  }, 0);

  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());

  const monthTransactions = transactions.filter(t => {
    const tDate = new Date(t.date);
    return tDate >= monthStart && tDate <= monthEnd;
  });

  const monthIncome = monthTransactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => {
      const acc = accounts.find(a => a.id == t.account_id);
      return sum + getConvertedAmount(t.amount, acc?.currency);
    }, 0);

  const monthExpenses = monthTransactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => {
      const acc = accounts.find(a => a.id == t.account_id);
      return sum + Math.abs(getConvertedAmount(t.amount, acc?.currency));
    }, 0);

  const totalSavings = accounts
    .filter(acc => acc.type === 'savings')
    .reduce((sum, acc) => sum + getConvertedAmount(acc.balance, acc.currency), 0);

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Welcome Back!
          </h1>
          <p className="text-slate-600">Here's your financial overview (Base: USD)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Balance"
            value={`USD $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={Wallet}
            positive={totalBalance >= 0}
          />
          <StatCard
            title="Monthly Income"
            value={`USD $${monthIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={TrendingUp}
            positive={true}
          />
          <StatCard
            title="Monthly Expenses"
            value={`USD $${monthExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={TrendingDown}
            positive={false}
          />
          <StatCard
            title="Total Savings"
            value={`USD $${totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={PiggyBank}
            positive={true}
          />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Your Accounts</h2>
          {accountsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : accounts.length === 0 ? (
            <div className="text-center py-12 bg-white/80 rounded-xl border-2 border-dashed border-slate-300">
              <Wallet className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-600 mb-2">No accounts yet</p>
              <p className="text-sm text-slate-500">Add your first account to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accounts.map((account) => (
                <AccountCard key={account.id} account={account} />
              ))}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <SpendingChart transactions={monthTransactions} />
          <UpcomingBills bills={bills} />
        </div>

        <GoalProgress goals={goals} />
      </div>
    </div>
  );
}