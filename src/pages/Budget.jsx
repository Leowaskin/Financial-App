// src/pages/Budget.jsx

import React, { useState } from "react";
import { apiClient } from "@/api/supabaseClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Plus, AlertCircle } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";

export default function Budget() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentMonth] = useState(format(new Date(), 'yyyy-MM'));
  const queryClient = useQueryClient();

  const { data: budgets = [] } = useQuery({
    queryKey: ['budgets', currentMonth],
    queryFn: () => apiClient.entities.Budget.list(), // Simplified for now
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiClient.entities.Transaction.list(),
  });

  const [formData, setFormData] = useState({ category: 'groceries', monthly_limit: '' });

  const resetForm = () => setFormData({ category: 'groceries', monthly_limit: '' });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Budget.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      monthly_limit: parseFloat(formData.monthly_limit),
      month: currentMonth,
    });
  };

  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const monthTransactions = transactions.filter(t => {
    const tDate = new Date(t.date);
    return tDate >= monthStart && tDate <= monthEnd && t.amount < 0;
  });

  const getSpentAmount = (category) => {
    return monthTransactions
      .filter(t => t.category === category)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  };

  const categories = [
    'groceries', 'dining', 'transportation', 'entertainment', 'shopping',
    'utilities', 'rent_mortgage', 'healthcare', 'insurance', 'education', 'other'
  ];

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Budget</h1>
            <p className="text-slate-600">Set spending limits and track progress</p>
          </div>
          <Button
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Budget
          </Button>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Set Budget Limit</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat.replace(/_/g, ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="monthly_limit">Monthly Limit</Label>
                <Input id="monthly_limit" type="number" step="0.01" value={formData.monthly_limit} onChange={(e) => setFormData({ ...formData, monthly_limit: e.target.value })} required />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Set Budget</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">{format(new Date(), 'MMMM yyyy')}</h2>
          <p className="text-slate-500">Your budget performance this month</p>
        </div>

        {budgets.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-12">
              <Plus className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-600 mb-2">No budgets set</p>
              <p className="text-sm text-slate-500">Set your first budget to start tracking spending</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {budgets.map((budget) => {
              const spent = getSpentAmount(budget.category);
              const percentage = (spent / budget.monthly_limit) * 100;
              const isOverBudget = spent > budget.monthly_limit;
              return (
                <Card key={budget.id} className="border-slate-200 bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl capitalize">{budget.category.replace(/_/g, ' ')}</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">${spent.toFixed(2)} of ${budget.monthly_limit.toFixed(2)}</p>
                      </div>
                      {isOverBudget && (<div className="flex items-center gap-1 text-red-600 text-sm font-medium"><AlertCircle className="w-4 h-4" />Over Budget</div>)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Progress value={Math.min(percentage, 100)} className={`h-3 ${isOverBudget ? '[&>div]:bg-red-500' : '[&>div]:bg-emerald-500'}`} />
                    <div className="flex justify-between mt-2 text-sm">
                      <span className={isOverBudget ? 'text-red-600' : 'text-slate-600'}>{percentage.toFixed(0)}% used</span>
                      <span className="text-slate-600">${(budget.monthly_limit - spent).toFixed(2)} remaining</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}