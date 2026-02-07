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

  const totalOwedToYou = balances.reduce((acc, b) => (b.amount > 0 ? acc + b.amount : acc), 0);
  const totalYouOwe = balances.reduce((acc, b) => (b.amount < 0 ? acc + Math.abs(b.amount) : acc), 0);
  const overallBalance = totalOwedToYou - totalYouOwe;

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Overall Balance</CardTitle>
            <CardDescription>Your total financial position.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${overallBalance > 0 ? 'text-green-500' : overallBalance < 0 ? 'text-red-500' : ''}`}>
              {formatCurrency(overallBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {overallBalance >= 0 ? 'You are owed this much in total.' : 'You owe this much in total.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Owed to You</CardTitle>
            <CardDescription>Amount others owe you.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{formatCurrency(totalOwedToYou)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total You Owe</CardTitle>
            <CardDescription>Amount you owe others.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{formatCurrency(totalYouOwe)}</div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Individual Balances</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {balances.map(({ person, amount }) => {
            const avatar = PlaceHolderImages.find(img => img.id === person.avatarId);
            const isOwed = amount > 0;
            const isOwing = amount < 0;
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
                      {amount === 0 ? "You are all settled up." : isOwed ? `Owes you` : `You owe`}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${isOwed ? 'text-green-500' : isOwing ? 'text-red-500' : ''}`}>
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
