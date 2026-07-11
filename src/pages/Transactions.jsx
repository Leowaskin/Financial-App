import React, { useState } from "react";
import { apiClient } from "@/api/apiClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { format } from "date-fns";

const categoryColors = {
  groceries: "bg-green-100 text-green-800 border-green-200",
  dining: "bg-orange-100 text-orange-800 border-orange-200",
  transportation: "bg-blue-100 text-blue-800 border-blue-200",
  entertainment: "bg-purple-100 text-purple-800 border-purple-200",
  shopping: "bg-pink-100 text-pink-800 border-pink-200",
  utilities: "bg-teal-100 text-teal-800 border-teal-200",
  rent_mortgage: "bg-red-100 text-red-800 border-red-200",
  healthcare: "bg-cyan-100 text-cyan-800 border-cyan-200",
  insurance: "bg-indigo-100 text-indigo-800 border-indigo-200",
  education: "bg-lime-100 text-lime-800 border-lime-200",
  income: "bg-emerald-100 text-emerald-800 border-emerald-200",
  savings: "bg-blue-100 text-blue-800 border-blue-200",
  other: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function Transactions() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiClient.entities.Account.list(),
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiClient.entities.Transaction.list(),
  });

  const [formData, setFormData] = useState({
    account_id: '', description: '', amount: '', category: 'other', date: format(new Date(), 'yyyy-MM-dd'), notes: '',
  });
  
  const resetForm = () => {
    setFormData({ account_id: '', description: '', amount: '', category: 'other', date: format(new Date(), 'yyyy-MM-dd'), notes: '' });
  };

  // --- NEW: Mutation to update an account's balance ---
  const updateAccountMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.entities.Account.update(id, data),
    onSuccess: () => {
      // After updating the account, invalidate the accounts query to refetch fresh data
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
    onError: (error) => {
      console.error("Failed to update account balance:", error);
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Transaction.create(data),
    onSuccess: (newTransactionData) => {
      // --- MODIFIED: On success, trigger the account balance update ---
      const newTransaction = newTransactionData[0]; // The created transaction is returned in an array
      const accountToUpdate = accounts.find(acc => acc.id == newTransaction.account_id);

      if (accountToUpdate) {
        const newBalance = accountToUpdate.balance + newTransaction.amount;
        updateAccountMutation.mutate({
          id: accountToUpdate.id,
          data: { balance: newBalance }
        });
      }

      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      amount: parseFloat(formData.amount),
    });
  };

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Transactions</h1>
            <p className="text-slate-600">Track all your income and expenses</p>
          </div>
          <Button
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Button>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div>
                  <Label htmlFor="account_id">Account</Label>
                  <Select
                    id="account_id"
                    value={formData.account_id}
                    onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                    required
                  >
                    <option value="" disabled>Select account</option>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                    ))}
                  </Select>
                </div>
                <div><Label htmlFor="description">Description</Label><Input id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required /></div>
                <div><Label htmlFor="amount">Amount (use negative for expenses)</Label><Input id="amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required /></div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <SelectItem value="groceries">Groceries</SelectItem>
                    <SelectItem value="dining">Dining</SelectItem>
                    <SelectItem value="transportation">Transportation</SelectItem>
                    <SelectItem value="entertainment">Entertainment</SelectItem>
                    <SelectItem value="shopping">Shopping</SelectItem>
                    <SelectItem value="utilities">Utilities</SelectItem>
                    <SelectItem value="rent_mortgage">Rent/Mortgage</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="insurance">Insurance</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </Select>
                </div>
                <div><Label htmlFor="date">Date</Label><Input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required /></div>
                <div><Label htmlFor="notes">Notes (optional)</Label><Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} /></div>
                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                  <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Add Transaction</Button>
                </div>
              </form>
            </DialogContent>
        </Dialog>
        
        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : transactions.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-12">
              <Plus className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-600 mb-2">No transactions yet</p>
              <p className="text-sm text-slate-500">Add your first transaction to start tracking</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => {
              const account = accounts.find(a => a.id == transaction.account_id);
              const isIncome = transaction.amount > 0;
              return (
                <Card key={transaction.id} className="border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-md transition-all duration-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${isIncome ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                          {isIncome ? (<TrendingUp className="w-5 h-5 text-emerald-600" />) : (<TrendingDown className="w-5 h-5 text-rose-600" />)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{transaction.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-sm text-slate-500">{format(new Date(transaction.date), 'MMM d, yyyy')}</p>
                            <span className="text-slate-300">•</span>
                            <p className="text-sm text-slate-500">{account?.name || 'Unknown Account'}</p>
                          </div>
                          {transaction.notes && (<p className="text-xs text-slate-400 mt-1">{transaction.notes}</p>)}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isIncome ? '+' : '-'}{account?.currency || 'USD'} {Math.abs(transaction.amount).toFixed(2)}
                        </p>
                        <Badge variant="outline" className={`mt-2 ${categoryColors[transaction.category]}`}>{transaction.category.replace(/_/g, ' ')}</Badge>
                      </div>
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
