import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const COLORS = {
  groceries: '#10b981',
  dining: '#f59e0b',
  transportation: '#3b82f6',
  entertainment: '#8b5cf6',
  shopping: '#ec4899',
  utilities: '#14b8a6',
  rent_mortgage: '#ef4444',
  healthcare: '#06b6d4',
  insurance: '#6366f1',
  education: '#84cc16',
  other: '#64748b',
};

export default function SpendingChart({ transactions }) {
  const categoryTotals = transactions
    .filter(t => t.amount < 0 && t.category !== 'income' && t.category !== 'savings')
    .reduce((acc, t) => {
      const cat = t.category || 'other';
      acc[cat] = (acc[cat] || 0) + Math.abs(t.amount);
      return acc;
    }, {});

  const data = Object.entries(categoryTotals).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value: parseFloat(value.toFixed(2)),
  }));

  if (data.length === 0) {
    return (
      <Card className="border-slate-200 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-slate-500">
            No spending data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.name.replace(/ /g, '_')] || COLORS.other} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}