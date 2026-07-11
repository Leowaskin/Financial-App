// src/pages/Payback.jsx

import React, { useState } from "react";
import { apiClient } from "@/api/apiClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Shield, Plus, GraduationCap, Plane, Home, Briefcase, HandCoins } from "lucide-react";
import { format } from "date-fns";

const iconMap = {
  education: GraduationCap,
  travel: Plane,
  housing: Home,
  business: Briefcase,
  general: HandCoins
};

export default function Payback() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRepayOpen, setIsRepayOpen] = useState(false);
  const [selectedPayback, setSelectedPayback] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');
  const queryClient = useQueryClient();

  const { data: paybacks = [], isLoading } = useQuery({
    queryKey: ['paybacks'],
    queryFn: () => apiClient.entities.Payback.list(),
  });

  const [formData, setFormData] = useState({
    title: '', description: '', amount_invested: '', date_invested: format(new Date(), 'yyyy-MM-dd'), category: 'general'
  });

  const resetForm = () => setFormData({
    title: '', description: '', amount_invested: '', date_invested: format(new Date(), 'yyyy-MM-dd'), category: 'general'
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Payback.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paybacks'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.entities.Payback.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paybacks'] });
      setIsRepayOpen(false);
      setSelectedPayback(null);
      setRepayAmount('');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      amount_invested: parseFloat(formData.amount_invested),
      amount_repaid: 0,
    });
  };

  const handleRepay = (e) => {
    e.preventDefault();
    if (selectedPayback) {
      updateMutation.mutate({
        id: selectedPayback.id,
        data: { amount_repaid: selectedPayback.amount_repaid + parseFloat(repayAmount) },
      });
    }
  };

  const totalInvested = paybacks.reduce((sum, p) => sum + p.amount_invested, 0);
  const totalRepaid = paybacks.reduce((sum, p) => sum + p.amount_repaid, 0);
  const totalRemaining = totalInvested - totalRepaid;

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Payback</h1>
            <p className="text-slate-600">Track and manage repayments for parental investments</p>
          </div>
          <Button
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Investment
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-indigo-500 to-blue-600 text-white border-none shadow-lg">
            <CardContent className="p-6">
              <p className="text-blue-100 mb-1 text-sm font-medium">Total Invested In Me</p>
              <p className="text-3xl font-bold">${totalInvested.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none shadow-lg">
            <CardContent className="p-6">
              <p className="text-emerald-100 mb-1 text-sm font-medium">Total Repaid</p>
              <p className="text-3xl font-bold">${totalRepaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500 to-rose-600 text-white border-none shadow-lg">
            <CardContent className="p-6">
              <p className="text-orange-100 mb-1 text-sm font-medium">Remaining to Repay</p>
              <p className="text-3xl font-bold">${totalRemaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </CardContent>
          </Card>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader><DialogTitle>Record New Investment</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div><Label htmlFor="title">Investment Title</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., College Tuition" required /></div>
              <div><Label htmlFor="description">Description</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Details..." /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label htmlFor="amount_invested">Amount ($)</Label><Input id="amount_invested" type="number" step="0.01" value={formData.amount_invested} onChange={(e) => setFormData({ ...formData, amount_invested: e.target.value })} required /></div>
                <div><Label htmlFor="date_invested">Date Received</Label><Input id="date_invested" type="date" value={formData.date_invested} onChange={(e) => setFormData({ ...formData, date_invested: e.target.value })} required /></div>
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select id="category" className="w-full border-slate-200 rounded-md shadow-sm h-10 px-3 border" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                  <option value="education">Education</option>
                  <option value="housing">Housing</option>
                  <option value="travel">Travel</option>
                  <option value="business">Business</option>
                  <option value="general">General Support</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600">Save Record</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3].map((i) => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : paybacks.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/50">
            <CardContent className="text-center py-16">
              <Shield className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-lg font-medium text-slate-700 mb-2">No records yet</p>
              <p className="text-slate-500 mb-6">Start tracking the investments made in your future.</p>
              <Button onClick={() => setIsDialogOpen(true)} variant="outline">Add Record</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paybacks.map((payback) => {
              const Icon = iconMap[payback.category] || Shield;
              const progress = (payback.amount_repaid / payback.amount_invested) * 100;
              const isPaidOff = payback.amount_repaid >= payback.amount_invested;

              return (
                <Card key={payback.id} className={`border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 ${isPaidOff ? 'border-emerald-200 bg-emerald-50/30' : ''}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl ${isPaidOff ? 'bg-emerald-100 text-emerald-600' : 'bg-gradient-to-br from-indigo-100 to-blue-100 text-indigo-600'}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      {isPaidOff && (<span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider">Paid Off!</span>)}
                    </div>
                    <CardTitle className="text-xl">{payback.title}</CardTitle>
                    <p className="text-xs text-slate-500 mt-1">Received {format(new Date(payback.date_invested), 'MMMM yyyy')}</p>
                    {payback.description && <p className="text-sm text-slate-600 mt-3 line-clamp-2">{payback.description}</p>}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1 text-sm">
                          <span className="text-slate-500">Repayment Progress</span>
                          <span className="font-semibold text-slate-900">${payback.amount_repaid.toFixed(0)} / ${payback.amount_invested.toFixed(0)}</span>
                        </div>
                        <Progress value={Math.min(progress, 100)} className={`h-2.5 ${isPaidOff ? '[&>div]:bg-emerald-500' : '[&>div]:bg-gradient-to-r [&>div]:from-blue-500 [&>div]:to-indigo-600'}`} />
                      </div>
                      
                      {!isPaidOff && (
                        <Button className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white" onClick={() => { setSelectedPayback(payback); setIsRepayOpen(true); }}>
                          Log Repayment
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Dialog open={isRepayOpen} onOpenChange={setIsRepayOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader><DialogTitle>Log Repayment</DialogTitle></DialogHeader>
            <form onSubmit={handleRepay} className="space-y-6 pt-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="font-semibold text-lg text-slate-900">{selectedPayback?.title}</p>
                <p className="text-sm text-slate-600 mt-1">Remaining: ${(selectedPayback?.amount_invested - selectedPayback?.amount_repaid)?.toFixed(2)}</p>
              </div>
              <div>
                <Label htmlFor="repay_amount">Repayment Amount ($)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <Input id="repay_amount" type="number" step="0.01" className="pl-8" value={repayAmount} onChange={(e) => setRepayAmount(e.target.value)} required autoFocus />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsRepayOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-slate-800 to-slate-900 text-white">Save Repayment</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
