import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({ title, value, change, icon: Icon, positive = true }) {
  return (
    <Card className="border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl ${positive ? 'bg-emerald-100' : 'bg-rose-100'}`}>
            <Icon className={`w-6 h-6 ${positive ? 'text-emerald-600' : 'text-rose-600'}`} />
          </div>
          {change && (
            <div className={`flex items-center gap-1 text-sm font-medium ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {positive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {change}
            </div>
          )}
        </div>
        <p className="text-sm text-slate-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  );
}