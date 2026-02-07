'use client';

import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getCategoryIcon } from './icons';
import type { Expense, Person } from '@/lib/types';

export function RecentExpenses({ expenses, allUsers }: { expenses: Expense[], allUsers: Person[]}) {
  const recent = expenses.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
        <CardDescription>Your 5 most recent transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recent.map(expense => {
            const payer = allUsers.find(u => u.id === expense.paidById);
            const CategoryIcon = getCategoryIcon(expense.category);
            return (
              <div key={expense.id} className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">{expense.description}</p>
                  <p className="text-sm text-muted-foreground">Paid by {payer?.name}</p>
                </div>
                <div className="ml-auto font-medium text-right">
                    <div>{formatCurrency(expense.totalAmount)}</div>
                    <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                        <CategoryIcon className="h-3 w-3" />
                        {expense.category}
                    </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  );
}
