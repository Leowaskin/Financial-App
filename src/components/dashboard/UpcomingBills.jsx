import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Calendar } from "lucide-react";
import { format, isPast, differenceInDays } from "date-fns";

export default function UpcomingBills({ bills }) {
  const upcomingBills = bills
    .filter(b => !b.paid)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 5);

  const getBillStatus = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const daysUntil = differenceInDays(due, today);

    if (isPast(due)) return { text: 'Overdue', color: 'bg-red-100 text-red-800 border-red-200' };
    if (daysUntil <= 3) return { text: 'Due Soon', color: 'bg-orange-100 text-orange-800 border-orange-200' };
    return { text: 'Upcoming', color: 'bg-blue-100 text-blue-800 border-blue-200' };
  };

  return (
    <Card className="border-slate-200 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Upcoming Bills
        </CardTitle>
      </CardHeader>
      <CardContent>
        {upcomingBills.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No upcoming bills</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingBills.map((bill) => {
              const status = getBillStatus(bill.due_date);
              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors duration-200"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{bill.name}</p>
                    <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(bill.due_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 mb-1">
                      ${bill.amount.toFixed(2)}
                    </p>
                    <Badge variant="outline" className={status.color}>
                      {status.text}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}