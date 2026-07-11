import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, CreditCard, TrendingUp, Building } from "lucide-react";

const accountIcons = {
  checking: Wallet,
  savings: TrendingUp,
  credit_card: CreditCard,
  loan: Building,
  investment: TrendingUp,
};

const accountColors = {
  checking: "from-blue-500 to-blue-600",
  savings: "from-green-500 to-emerald-600",
  credit_card: "from-purple-500 to-purple-600",
  loan: "from-orange-500 to-orange-600",
  investment: "from-indigo-500 to-indigo-600",
};

export default function AccountCard({ account }) {
  const Icon = accountIcons[account.type] || Wallet;
  const colorClass = accountColors[account.type] || "from-gray-500 to-gray-600";
  const isNegative = account.balance < 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-slate-200 bg-white/80 backdrop-blur-sm">
      <CardContent className="p-0">
        <div className={`bg-gradient-to-r ${colorClass} p-4 text-white`}>
          <div className="flex justify-between items-start mb-2">
            <div className="bg-white/20 p-2 rounded-lg">
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-xs bg-white/20 px-2 py-1 rounded">
              {account.type.replace('_', ' ').toUpperCase()}
            </div>
          </div>
          <h3 className="font-semibold text-lg truncate">{account.name}</h3>
          <p className="text-sm opacity-90">{account.institution || 'Personal Account'}</p>
        </div>
        <div className="p-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-xs text-slate-500 mb-1">Current Balance</p>
              <p className={`text-2xl font-bold ${isNegative ? 'text-red-600' : 'text-slate-900'}`}>
                {account.currency || 'USD'} {Math.abs(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {isNegative && <span className="text-sm ml-1">DR</span>}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
