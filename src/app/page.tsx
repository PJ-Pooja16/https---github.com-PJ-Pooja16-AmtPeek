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
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { calculateBalances } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const balances = calculateBalances();

  const totalYouGetBack = balances.reduce((acc, b) => (b.amount > 0 ? acc + b.amount : acc), 0);
  const totalYouGive = balances.reduce((acc, b) => (b.amount < 0 ? acc + Math.abs(b.amount) : acc), 0);
  const overallBalance = totalYouGetBack - totalYouGive;

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Overall Balance</CardTitle>
            <CardDescription>Your total financial position.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${overallBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {formatCurrency(overallBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {overallBalance >= 0 ? 'This is the total amount you will get back.' : 'This is the total amount you need to give.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total You Get Back</CardTitle>
            <CardDescription>From all friends.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{formatCurrency(totalYouGetBack)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total You Give</CardTitle>
            <CardDescription>To all friends.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{formatCurrency(totalYouGive)}</div>
          </CardContent>
        </Card>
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
