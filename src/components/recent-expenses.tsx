import { expenses, allUsers } from '@/lib/data';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getCategoryIcon } from './icons';
import { Badge } from './ui/badge';

export function RecentExpenses() {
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
            const payerAvatar = PlaceHolderImages.find(img => img.id === payer?.avatarId);
            const CategoryIcon = getCategoryIcon(expense.category);
            return (
              <div key={expense.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                    {payerAvatar && <AvatarImage src={payerAvatar.imageUrl} alt={payer?.name} />}
                    <AvatarFallback>{payer?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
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
