// src/pages/Goals.jsx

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
import { Select, SelectItem } from "@/components/ui/select";
import { Plus, Target, Plane, Home, GraduationCap, Heart, CheckCircle2, Trophy } from "lucide-react";
import { format, differenceInDays } from "date-fns";

const iconMap = { vacation: Plane, house: Home, education: GraduationCap, emergency: Heart, general: Target };

export default function Goals() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [fundsAmount, setFundsAmount] = useState('');
  const [activeTab, setActiveTab] = useState('in-progress');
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

  const inProgressGoals = goals.filter(g => g.current_amount < g.target_amount);
  const completedGoals = goals.filter(g => g.current_amount >= g.target_amount);

  const GoalCard = ({ goal, isCompleted }) => {
    const Icon = iconMap[goal.icon] || Target;
    const progress = (goal.current_amount / goal.target_amount) * 100;
    const daysLeft = differenceInDays(new Date(goal.target_date), new Date());

    return (
      <Card className={`border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${isCompleted ? 'border-emerald-200 bg-emerald-50/50' : ''}`}>
        <CardHeader>
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl ${isCompleted ? 'bg-emerald-200 text-emerald-700' : 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700'}`}>
              <Icon className="w-6 h-6" />
            </div>
            {isCompleted && (
              <div className="flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium animate-in fade-in zoom-in">
                <CheckCircle2 className="w-4 h-4" /> Completed
              </div>
            )}
          </div>
          <CardTitle className="text-xl">{goal.title}</CardTitle>
          {goal.description && (<p className="text-sm text-slate-500 mt-2 line-clamp-2">{goal.description}</p>)}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-500">Progress</span>
                <span className="text-sm font-semibold text-slate-900">${goal.current_amount.toFixed(0)} / ${goal.target_amount.toFixed(0)}</span>
              </div>
              <Progress value={Math.min(progress, 100)} className={`h-3 ${isCompleted ? '[&>div]:bg-emerald-500' : '[&>div]:bg-gradient-to-r [&>div]:from-blue-500 [&>div]:to-indigo-600'}`} />
              <p className="text-xs text-slate-500 mt-1">{progress.toFixed(0)}% complete</p>
            </div>
            {!isCompleted && (
              <>
                <div className="flex justify-between text-sm">
                  <div><p className="text-slate-500">Target Date</p><p className="font-semibold text-slate-900">{format(new Date(goal.target_date), 'MMM d, yyyy')}</p></div>
                  <div className="text-right"><p className="text-slate-500">Days Left</p><p className={`font-semibold ${daysLeft < 30 ? 'text-orange-600' : 'text-slate-900'}`}>{daysLeft > 0 ? daysLeft : 0}</p></div>
                </div>
                <Button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all" onClick={() => { setSelectedGoal(goal); setIsAddFundsOpen(true); }}>
                  Add Funds
                </Button>
              </>
            )}
            {isCompleted && (
              <div className="pt-4 text-center">
                <p className="text-emerald-600 font-medium flex items-center justify-center gap-2">
                  <Trophy className="w-5 h-5" /> Goal Achieved on {format(new Date(), 'MMM d, yyyy')}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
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
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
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
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader><DialogTitle>Create Savings Goal</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div><Label htmlFor="title">Goal Title</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Summer Vacation" required /></div>
              <div><Label htmlFor="description">Description</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Optional details..." /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label htmlFor="target_amount">Target Amount ($)</Label><Input id="target_amount" type="number" step="0.01" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} required /></div>
                <div><Label htmlFor="target_date">Target Date</Label><Input id="target_date" type="date" value={formData.target_date} onChange={(e) => setFormData({ ...formData, target_date: e.target.value })} required /></div>
              </div>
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
                <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600">Create Goal</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3].map((i) => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : goals.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-16">
              <Target className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-lg font-medium text-slate-700 mb-2">No goals yet</p>
              <p className="text-slate-500 mb-6">Create your first savings goal to start tracking progress</p>
              <Button onClick={() => setIsDialogOpen(true)} variant="outline">Create a Goal</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="w-full">
            <div className="flex items-center gap-2 mb-6 bg-slate-100/80 p-1 rounded-lg w-fit">
              <button 
                onClick={() => setActiveTab('in-progress')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'in-progress' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
              >
                In Progress ({inProgressGoals.length})
              </button>
              <button 
                onClick={() => setActiveTab('completed')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'completed' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Completed ({completedGoals.length})
              </button>
            </div>
            
            {activeTab === 'in-progress' && (
              <div>
                {inProgressGoals.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 bg-white/50 rounded-xl border border-slate-200">No active goals. Time to set a new one!</div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {inProgressGoals.map(goal => <GoalCard key={goal.id} goal={goal} isCompleted={false} />)}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'completed' && (
              <div>
                {completedGoals.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 bg-white/50 rounded-xl border border-slate-200">You haven't completed any goals yet. Keep saving!</div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {completedGoals.map(goal => <GoalCard key={goal.id} goal={goal} isCompleted={true} />)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <Dialog open={isAddFundsOpen} onOpenChange={setIsAddFundsOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader><DialogTitle>Add Funds to Goal</DialogTitle></DialogHeader>
            <form onSubmit={handleAddFunds} className="space-y-6 pt-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <Label className="text-slate-500 text-xs uppercase tracking-wider mb-1 block">Goal Target</Label>
                <p className="font-semibold text-lg text-slate-900">{selectedGoal?.title}</p>
                <p className="text-sm text-slate-600 mt-1">Current: ${selectedGoal?.current_amount.toFixed(2)} / ${selectedGoal?.target_amount.toFixed(2)}</p>
                <Progress value={(selectedGoal?.current_amount / selectedGoal?.target_amount) * 100} className="h-2 mt-3" />
              </div>
              <div>
                <Label htmlFor="funds_amount">Amount to Add ($)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <Input id="funds_amount" type="number" step="0.01" className="pl-8" value={fundsAmount} onChange={(e) => setFundsAmount(e.target.value)} required autoFocus />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsAddFundsOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600">Add Funds</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
