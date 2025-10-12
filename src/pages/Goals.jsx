// src/pages/Goals.jsx

import React, { useState } from "react";
import { apiClient } from "@/api/supabaseClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Select, SelectItem } from "@/components/ui/select";
import { Plus, Target, Plane, Home, GraduationCap, Heart } from "lucide-react";
import { format, differenceInDays } from "date-fns";

const iconMap = { vacation: Plane, house: Home, education: GraduationCap, emergency: Heart, general: Target };

export default function Goals() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [fundsAmount, setFundsAmount] = useState('');
  const queryClient = useQueryClient();

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: () => apiClient.entities.Goal.list(),
  });

  const [formData, setFormData] = useState({ title: '', description: '', target_amount: '', target_date: '', icon: 'general' });

  const resetForm = () => setFormData({ title: '', description: '', target_amount: '', target_date: '', icon: 'general' });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Goal.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.entities.Goal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setIsAddFundsOpen(false);
      setSelectedGoal(null);
      setFundsAmount('');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      target_amount: parseFloat(formData.target_amount),
      current_amount: 0,
    });
  };

  const handleAddFunds = (e) => {
    e.preventDefault();
    if (selectedGoal) {
      updateMutation.mutate({
        id: selectedGoal.id,
        data: { current_amount: selectedGoal.current_amount + parseFloat(fundsAmount) },
      });
    }
  };

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Goals</h1>
            <p className="text-slate-600">Save for what matters most</p>
          </div>
          <Button
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Goal
          </Button>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Savings Goal</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div><Label htmlFor="title">Goal Title</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required /></div>
              <div><Label htmlFor="description">Description</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
              <div><Label htmlFor="target_amount">Target Amount</Label><Input id="target_amount" type="number" step="0.01" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} required /></div>
              <div><Label htmlFor="target_date">Target Date</Label><Input id="target_date" type="date" value={formData.target_date} onChange={(e) => setFormData({ ...formData, target_date: e.target.value })} required /></div>
              <div>
                <Label htmlFor="icon">Icon</Label>
                <Select id="icon" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })}>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="vacation">Vacation</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="emergency">Emergency Fund</SelectItem>
                </Select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Create Goal</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-6">{[1, 2].map((i) => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : goals.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-12">
              <Target className="w-16 h-16 mx-auto text-slate-400 mb-4" /><p className="text-slate-600 mb-2">No goals yet</p><p className="text-sm text-slate-500">Create your first savings goal to start tracking progress</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const Icon = iconMap[goal.icon] || Target;
              const progress = (goal.current_amount / goal.target_amount) * 100;
              const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
              const isCompleted = goal.current_amount >= goal.target_amount;
              return (
                <Card key={goal.id} className="border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100"><Icon className="w-6 h-6 text-emerald-600" /></div>
                      {isCompleted && (<div className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">Completed! 🎉</div>)}
                    </div>
                    <CardTitle className="text-xl">{goal.title}</CardTitle>
                    {goal.description && (<p className="text-sm text-slate-500 mt-2">{goal.description}</p>)}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2"><span className="text-sm text-slate-500">Progress</span><span className="text-sm font-semibold text-slate-900">${goal.current_amount.toFixed(0)} / ${goal.target_amount.toFixed(0)}</span></div>
                        <Progress value={Math.min(progress, 100)} className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-teal-600" /><p className="text-xs text-slate-500 mt-1">{progress.toFixed(0)}% complete</p>
                      </div>
                      <div className="flex justify-between text-sm">
                        <div><p className="text-slate-500">Target Date</p><p className="font-semibold text-slate-900">{format(new Date(goal.target_date), 'MMM d, yyyy')}</p></div>
                        <div className="text-right"><p className="text-slate-500">Days Left</p><p className="font-semibold text-slate-900">{daysLeft > 0 ? daysLeft : 0}</p></div>
                      </div>
                      <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700" onClick={() => { setSelectedGoal(goal); setIsAddFundsOpen(true); }} disabled={isCompleted}>
                        {isCompleted ? 'Goal Achieved!' : 'Add Funds'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Dialog open={isAddFundsOpen} onOpenChange={setIsAddFundsOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Funds to Goal</DialogTitle></DialogHeader>
            <form onSubmit={handleAddFunds} className="space-y-4 pt-4">
              <div>
                <Label>Goal</Label><p className="font-semibold text-lg">{selectedGoal?.title}</p><p className="text-sm text-slate-500">Current: ${selectedGoal?.current_amount.toFixed(2)} / ${selectedGoal?.target_amount.toFixed(2)}</p>
              </div>
              <div>
                <Label htmlFor="funds_amount">Amount to Add</Label><Input id="funds_amount" type="number" step="0.01" value={fundsAmount} onChange={(e) => setFundsAmount(e.target.value)} required />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddFundsOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Add Funds</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
