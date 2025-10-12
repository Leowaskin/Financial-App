// src/pages/Bills.jsx

import React, { useState } from "react";
import { apiClient } from "@/api/supabaseClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Bell, Calendar, AlertCircle } from "lucide-react";
import { format, isPast, differenceInDays } from "date-fns";

export default function Bills() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: () => apiClient.entities.Bill.list(),
  });

  const [formData, setFormData] = useState({ name: '', amount: '', due_date: '', category: 'utilities', recurring: true, frequency: 'monthly' });

  const resetForm = () => setFormData({ name: '', amount: '', due_date: '', category: 'utilities', recurring: true, frequency: 'monthly' });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Bill.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.entities.Bill.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      amount: parseFloat(formData.amount),
      paid: false,
    });
  };

  const togglePaid = (bill) => {
    updateMutation.mutate({ id: bill.id, data: { paid: !bill.paid } });
  };

  const getBillStatus = (bill) => {
    if (bill.paid) return { text: 'Paid', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: null };
    const today = new Date();
    const due = new Date(bill.due_date);
    const daysUntil = differenceInDays(due, today);
    if (isPast(due)) return { text: 'Overdue', color: 'bg-red-100 text-red-800 border-red-200', icon: AlertCircle };
    if (daysUntil <= 3) return { text: 'Due Soon', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: Bell };
    return { text: 'Upcoming', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Calendar };
  };

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Bills</h1>
            <p className="text-slate-600">Never miss a payment</p>
          </div>
          <Button
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Bill
          </Button>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Bill</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div><Label htmlFor="name">Bill Name</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
              <div><Label htmlFor="amount">Amount</Label><Input id="amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required /></div>
              <div><Label htmlFor="due_date">Due Date</Label><Input id="due_date" type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} required /></div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="utilities">Utilities</SelectItem><SelectItem value="rent_mortgage">Rent/Mortgage</SelectItem><SelectItem value="insurance">Insurance</SelectItem><SelectItem value="subscriptions">Subscriptions</SelectItem><SelectItem value="loans">Loans</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2"><Checkbox id="recurring" checked={formData.recurring} onCheckedChange={(checked) => setFormData({ ...formData, recurring: checked })} /><Label htmlFor="recurring">Recurring bill</Label></div>
              {formData.recurring && (
                <div>
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select value={formData.frequency} onValueChange={(value) => setFormData({ ...formData, frequency: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem><SelectItem value="yearly">Yearly</SelectItem></SelectContent>
                  </Select>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Add Bill</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : bills.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-12"><Bell className="w-16 h-16 mx-auto text-slate-400 mb-4" /><p className="text-slate-600 mb-2">No bills yet</p><p className="text-sm text-slate-500">Add your first bill to start tracking payments</p></CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bills.map((bill) => {
              const status = getBillStatus(bill);
              const StatusIcon = status.icon;
              return (
                <Card key={bill.id} className="border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-md transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <Checkbox checked={bill.paid} onCheckedChange={() => togglePaid(bill)} className="h-6 w-6" />
                        <div className="flex-1">
                          <h3 className={`font-semibold text-lg ${bill.paid ? 'line-through text-slate-400' : 'text-slate-900'}`}>{bill.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-sm text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" />{format(new Date(bill.due_date), 'MMM d, yyyy')}</p>
                            {bill.recurring && (<Badge variant="outline" className="text-xs">{bill.frequency}</Badge>)}
                            <Badge variant="outline" className="text-xs capitalize">{bill.category.replace(/_/g, ' ')}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-slate-900 mb-2">${bill.amount.toFixed(2)}</p>
                        <Badge variant="outline" className={`${status.color} flex items-center gap-1`}>{StatusIcon && <StatusIcon className="w-3 h-3" />}{status.text}</Badge>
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