import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { allUsers, expenses } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import type { Expense, Person } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { format } from 'date-fns';
import { getCategoryIcon } from "./icons";

export function PersonProfileDetails({ personId }: { personId: string }) {
  const person = allUsers.find(p => p.id === personId);
  const mainUser = allUsers.find(p => p.id === 'me')!;

  if (!person) {
    return <p>Person not found.</p>;
  }
  
  const avatar = PlaceHolderImages.find(img => img.id === person.avatarId);

  const relevantExpenses = expenses.filter(e => 
    e.participants.some(p => p.personId === person.id) &&
    e.participants.some(p => p.personId === mainUser.id)
  );

  let totalPaidByMeForPerson = 0;
  let totalPaidByPersonForMe = 0;

  relevantExpenses.forEach(e => {
    if (e.paidById === mainUser.id) {
      const personShare = e.participants.find(p => p.personId === person.id)?.share || 0;
      totalPaidByMeForPerson += personShare;
    } else if (e.paidById === person.id) {
      const myShare = e.participants.find(p => p.personId === mainUser.id)?.share || 0;
      totalPaidByPersonForMe += myShare;
    }
  });

  const balance = totalPaidByMeForPerson - totalPaidByPersonForMe;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16">
            {avatar && <AvatarImage src={avatar.imageUrl} alt={person.name} />}
            <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl">{person.name}</CardTitle>
            <CardDescription>
                {balance === 0 ? `You and ${person.name} are all settled up.` : balance > 0 ? `You get back ${formatCurrency(balance)} from ${person.name}` : `You give ${formatCurrency(Math.abs(balance))} to ${person.name}`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base text-muted-foreground">You paid for {person.name}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold">{formatCurrency(totalPaidByMeForPerson)}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-base text-muted-foreground">{person.name} paid for you</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold">{formatCurrency(totalPaidByPersonForMe)}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-base text-muted-foreground">Net Balance</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className={`text-2xl font-bold ${balance > 0 ? 'text-green-500' : balance < 0 ? 'text-red-500' : ''}`}>
                      {formatCurrency(balance)}
                    </p>
                </CardContent>
            </Card>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>All expenses shared between you and {person.name}.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Paid By</TableHead>
                <TableHead className="text-right">Your Share</TableHead>
                <TableHead className="text-right">{person.name}'s Share</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {relevantExpenses.length > 0 ? relevantExpenses.map(expense => {
                const myShare = expense.participants.find(p => p.personId === mainUser.id)?.share || 0;
                const personShare = expense.participants.find(p => p.personId === person.id)?.share || 0;
                const payer = allUsers.find(u => u.id === expense.paidById);
                const CategoryIcon = getCategoryIcon(expense.category);

                return (
                  <TableRow key={expense.id}>
                    <TableCell>{format(new Date(expense.date), 'MMM d, yyyy')}</TableCell>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                           <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                           {expense.description}
                        </div>
                    </TableCell>
                    <TableCell>{payer?.name}</TableCell>
                    <TableCell className="text-right">{formatCurrency(myShare)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(personShare)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(expense.totalAmount)}</TableCell>
                  </TableRow>
                )
              }) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">No expenses with {person.name} yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
