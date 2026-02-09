'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Expense, Person } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { format } from 'date-fns';
import { getCategoryIcon } from "./icons";
import { useUser, useCollection, useDoc, useFirestore } from "@/firebase";
import { useMemo } from 'react';
import { collection, doc, query, where } from "firebase/firestore";

export function PersonProfileDetails({ personId }: { personId: string }) {
  const db = useFirestore();
  const { user: mainUser } = useUser();
  
  const personRef = useMemo(() => db ? doc(db, 'users', personId) : null, [db, personId]);
  const { data: person, loading: personLoading } = useDoc(personRef);
  
  const allUsersRef = useMemo(() => db ? collection(db, 'users') : null, [db]);
  const { data: allUsers, loading: allUsersLoading } = useCollection(allUsersRef);

  const expensesQuery = useMemo(() => {
    if (!db || !mainUser) return null;
    return query(
      collection(db, 'expenses'),
      where('participantIds', 'array-contains', mainUser.uid)
    );
  }, [db, mainUser]);

  const { data: userExpenses, loading: expensesLoading } = useCollection(expensesQuery);
  
  const relevantExpenses = useMemo(() => {
      if (!userExpenses) return [];
      return userExpenses.filter(e => e.participantIds.includes(personId));
  }, [userExpenses, personId]);


  if (personLoading || allUsersLoading || expensesLoading || !mainUser) {
    return <p>Loading...</p>;
  }

  if (!person) {
    return <p>Person not found.</p>;
  }
  
  let totalPaidByMeForPerson = 0;
  let totalPaidByPersonForMe = 0;

  relevantExpenses.forEach((e: Expense) => {
    if (e.paidById === mainUser.uid) {
      const personShare = e.participants.find(p => p.personId === personId)?.share || 0;
      totalPaidByMeForPerson += personShare;
    } else if (e.paidById === personId) {
      const myShare = e.participants.find(p => p.personId === mainUser.uid)?.share || 0;
      totalPaidByPersonForMe += myShare;
    }
  });

  const balance = totalPaidByMeForPerson - totalPaidByPersonForMe;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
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
              {relevantExpenses.length > 0 ? relevantExpenses.map((expense: Expense) => {
                const myShare = expense.participants.find(p => p.personId === mainUser.uid)?.share || 0;
                const personShare = expense.participants.find(p => p.personId === personId)?.share || 0;
                const payer = allUsers.find((u: Person) => u.id === expense.paidById);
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
