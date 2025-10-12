import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Target } from "lucide-react";

export default function GoalProgress({ goals }) {
  const activeGoals = goals.slice(0, 3);

  return (
    <Card className="border-slate-200 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Goal Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activeGoals.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No active goals</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeGoals.map((goal) => {
              const progress = (goal.current_amount / goal.target_amount) * 100;
              return (
                <div key={goal.id}>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-slate-900">{goal.title}</span>
                    <span className="text-sm text-slate-500">
                      ${goal.current_amount.toFixed(0)} / ${goal.target_amount.toFixed(0)}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                  <p className="text-xs text-slate-500 mt-1">{progress.toFixed(0)}% complete</p>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}