'use client';

import { useState, useTransition, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, X, Check } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Person, Expense } from "@/lib/types";
import { calculateBalances, formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, doc, updateDoc, arrayUnion, arrayRemove, deleteDoc, query, where } from 'firebase/firestore';


export function ContactsList() {
  const db = useFirestore();
  const { user: mainUser } = useUser();
  
  const usersRef = useMemo(() => db ? collection(db, 'users') : null, [db]);
  const { data: usersCollection, loading: usersLoading } = useCollection(usersRef);

  const expensesQuery = useMemo(() => {
    if (!db || !mainUser) return null;
    return query(
      collection(db, 'expenses'),
      where('participantIds', 'array-contains', mainUser.uid)
    );
  }, [db, mainUser]);
  const { data: expenses, loading: expensesLoading } = useCollection(expensesQuery);
  
  const people = useMemo(() => {
    if (!usersCollection || !mainUser) return [];
    return usersCollection.filter(u => u.id !== mainUser.uid) as Person[];
  }, [usersCollection, mainUser]);


  const [isPending, startTransition] = useTransition();
  const [newAliases, setNewAliases] = useState<Record<string, string>>({});
  const [editingNameId, setEditingNameId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const { toast } = useToast();

  const balances = useMemo(() => {
    if (!people || !expenses || !mainUser) return [];
    return calculateBalances(people, expenses as Expense[], mainUser);
  }, [people, expenses, mainUser]);

  const handleAliasInputChange = (personId: string, value: string) => {
    setNewAliases(prev => ({ ...prev, [personId]: value }));
  };

  const handleAddAlias = (personId: string) => {
    if (!db) return;
    const alias = newAliases[personId];
    if (alias && alias.trim()) {
      startTransition(async () => {
        try {
          const personRef = doc(db, 'users', personId);
          await updateDoc(personRef, { aliases: arrayUnion(alias.trim()) });
          toast({ title: 'Alias added' });
          setNewAliases(prev => ({ ...prev, [personId]: '' }));
        } catch (e) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not add alias.' });
        }
      });
    }
  };

  const handleDeleteAlias = (personId: string, alias: string) => {
     if (!db) return;
     startTransition(async () => {
        try {
          const personRef = doc(db, 'users', personId);
          await updateDoc(personRef, { aliases: arrayRemove(alias) });
          toast({ title: 'Alias removed' });
        } catch (e) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not remove alias.' });
        }
     });
  }

  const handleRename = (person: Person) => {
    if (!db) return;
    if (editingNameId === person.id) {
        if (tempName.trim() && tempName.trim() !== person.name) {
            startTransition(async () => {
                try {
                  const personRef = doc(db, 'users', person.id);
                  await updateDoc(personRef, { name: tempName.trim() });
                  toast({ title: 'Name updated' });
                } catch(e) {
                    toast({ variant: 'destructive', title: 'Error', description: 'Could not update name.' });
                }
            });
        }
        setEditingNameId(null);
        setTempName('');
    } else {
        setEditingNameId(person.id);
        setTempName(person.name);
    }
  }

  const handleDeletePerson = (personId: string) => {
    if (!db) return;
    startTransition(async () => {
        try {
          // This is a simplified delete. A real app should handle cascading deletes of expenses.
          await deleteDoc(doc(db, 'users', personId));
          toast({ title: 'Friend removed' });
        } catch (e) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not remove friend.' });
        }
    });
  }

  if (usersLoading || expensesLoading) {
    return <div>Loading contacts...</div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {people.map(person => {
        const balance = balances.find(b => b.person.id === person.id)?.amount || 0;
        const isPositive = balance > 0;
        const isNegative = balance < 0;

        return (
          <Card key={person.id}>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="grid gap-1">
                        {editingNameId === person.id ? (
                            <div className="flex items-center gap-2">
                            <Input value={tempName} onChange={(e) => setTempName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleRename(person) }} disabled={isPending} />
                            <Button size="icon" onClick={() => handleRename(person)} disabled={isPending}><Check className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => setEditingNameId(null)} disabled={isPending}><X className="h-4 w-4" /></Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                            <CardTitle>{person.name}</CardTitle>
                            <Button size="icon" variant="ghost" onClick={() => handleRename(person)} disabled={isPending}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            </div>
                        )}
                        <CardDescription>
                            {balance === 0 ? "Settled up" : isPositive ? `You get back ${formatCurrency(balance)}` : `You give ${formatCurrency(Math.abs(balance))}`}
                        </CardDescription>
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive shrink-0" disabled={isPending}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete {person.name}. Associated expenses will NOT be deleted but may cause display issues. This action cannot be undone.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePerson(person.id)} disabled={isPending}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </CardHeader>
            <CardContent className="grid gap-4">
                <div>
                    <Label className="text-muted-foreground">Aliases</Label>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                    {person.aliases?.length ? person.aliases.map((alias, index) => (
                        <Badge key={`${alias}-${index}`} variant="secondary" className="group/badge relative pr-6">
                            {alias}
                            <button onClick={() => handleDeleteAlias(person.id, alias)} disabled={isPending} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full opacity-0 group-hover/badge:opacity-100 hover:bg-destructive/20 disabled:opacity-50">
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    )) : <p className="text-sm text-muted-foreground">No aliases defined.</p>}
                    </div>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor={`alias-input-${person.id}`}>Add New Alias</Label>
                    <div className="flex gap-2">
                        <Input 
                            id={`alias-input-${person.id}`} 
                            placeholder="e.g., Nammy"
                            value={newAliases[person.id] || ''}
                            onChange={(e) => handleAliasInputChange(person.id, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleAddAlias(person.id) }}
                            disabled={isPending}
                        />
                        <Button onClick={() => handleAddAlias(person.id)} disabled={isPending || !newAliases[person.id]}>{isPending ? 'Adding...' : 'Add'}</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Defining aliases helps group expenses correctly. (e.g. Bob and Robert)
                    </p>
                </div>
            </CardContent>
            <CardFooter>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={`/person/${person.id}`}>View History</Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
