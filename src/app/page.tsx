import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Scale, TrendingUp, TrendingDown } from 'lucide-react';
import { calculateBalances } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { expenses } from '@/lib/data';
import type { ExpenseCategory } from '@/lib/types';
import { ExpenseChart } from '@/components/expense-chart';
import { RecentExpenses } from '@/components/recent-expenses';


export default function Home() {
  const balances = calculateBalances();

  const totalYouGetBack = balances.reduce((acc, b) => (b.amount > 0 ? acc + b.amount : acc), 0);
  const totalYouGive = balances.reduce((acc, b) => (b.amount < 0 ? acc + Math.abs(b.amount) : acc), 0);
  const overallBalance = totalYouGetBack - totalYouGive;

  const categoryTotals = expenses.reduce((acc, expense) => {
    const category = expense.category;
    const amount = expense.totalAmount;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += amount;
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  const chartData = Object.entries(categoryTotals).map(([name, total]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    total,
  }));


  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Balance</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overallBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {formatCurrency(overallBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              Your total financial position
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total You Get Back</CardTitle>
             <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{formatCurrency(totalYouGetBack)}</div>
             <p className="text-xs text-muted-foreground">From all friends</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total You Give</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{formatCurrency(totalYouGive)}</div>
            <p className="text-xs text-muted-foreground">To all friends</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ExpenseChart data={chartData} />
        <RecentExpenses />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Individual Balances</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {balances.map(({ person, amount }) => {
            const avatar = PlaceHolderImages.find(img => img.id === person.avatarId);
            const isPositive = amount > 0;
            const isNegative = amount < 0;
            return (
              <Card key={person.id}>
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  <Avatar>
                    {avatar && <AvatarImage src={avatar.imageUrl} alt={person.name} />}
                    <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1">
                    <CardTitle>{person.name}</CardTitle>
                    <CardDescription>
                      {amount === 0 ? "You are all settled up." : isPositive ? `You get back` : `You give`}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : ''}`}>
                    {formatCurrency(Math.abs(amount))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href={`/person/${person.id}`}>View Details</Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
