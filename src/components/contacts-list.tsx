'use client';

import { useState } from 'react';
import { 
  people as initialPeople, 
  addPerson as savePerson, 
  addAlias as saveAlias,
  updatePersonName as savePersonName,
  deleteAlias as removeAlias,
  deletePerson as removePerson,
} from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Person } from "@/lib/types";

function AddFriendCard({ onFriendAdded }: { onFriendAdded: (newFriend: Person) => void }) {
  const [name, setName] = useState('');

  const handleAddFriend = () => {
    if (name.trim()) {
      const newFriend = savePerson({ name });
      onFriendAdded(newFriend);
      setName('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add a Friend</CardTitle>
        <CardDescription>Add a new person to track expenses with.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="friend-name">Friend's Name</Label>
          <Input 
            id="friend-name" 
            placeholder="e.g., Priya" 
            value={name} 
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddFriend() }}
          />
        </div>
        <Button onClick={handleAddFriend}>Add Friend</Button>
      </CardContent>
    </Card>
  )
}

export function ContactsList() {
  const [people, setPeople] = useState(initialPeople);
  const [newAliases, setNewAliases] = useState<Record<string, string>>({});

  const [editingNameId, setEditingNameId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');

  const handleFriendAdded = (newFriend: Person) => {
    setPeople(currentPeople => [...currentPeople, newFriend]);
  }

  const handleAliasInputChange = (personId: string, value: string) => {
    setNewAliases(prev => ({ ...prev, [personId]: value }));
  };

  const handleAddAlias = (personId: string) => {
    const alias = newAliases[personId];
    if (alias && alias.trim()) {
      const updatedPerson = saveAlias(personId, alias.trim());
      if (updatedPerson) {
        setPeople(currentPeople =>
          currentPeople.map(p => p.id === personId ? updatedPerson : p)
        );
        handleAliasInputChange(personId, '');
      }
    }
  };

  const handleDeleteAlias = (personId: string, alias: string) => {
    const updatedPerson = removeAlias(personId, alias);
    if (updatedPerson) {
        setPeople(currentPeople => 
            currentPeople.map(p => p.id === personId ? updatedPerson : p)
        )
    }
  }

  const handleRename = (person: Person) => {
    if (editingNameId === person.id) {
        const updatedPerson = savePersonName(person.id, tempName);
        if (updatedPerson) {
            setPeople(currentPeople =>
                currentPeople.map(p => p.id === person.id ? updatedPerson : p)
            );
        }
        setEditingNameId(null);
        setTempName('');
    } else {
        setEditingNameId(person.id);
        setTempName(person.name);
    }
  }

  const handleDeletePerson = (personId: string) => {
    removePerson(personId);
    setPeople(currentPeople => currentPeople.filter(p => p.id !== personId));
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <AddFriendCard onFriendAdded={handleFriendAdded} />
      {people.map(person => {
        const avatar = PlaceHolderImages.find(img => img.id === person.avatarId);
        return (
          <Card key={person.id}>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                        {avatar && <AvatarImage src={avatar.imageUrl} alt={person.name} />}
                        <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                            {editingNameId === person.id ? (
                                <div className="flex items-center gap-2">
                                <Input value={tempName} onChange={(e) => setTempName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleRename(person) }} />
                                <Button size="icon" onClick={() => handleRename(person)}><Check className="h-4 w-4" /></Button>
                                <Button size="icon" variant="ghost" onClick={() => setEditingNameId(null)}><X className="h-4 w-4" /></Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                <CardTitle>{person.name}</CardTitle>
                                <Button size="icon" variant="ghost" onClick={() => handleRename(person)}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                </div>
                            )}
                            <CardDescription>Friend Profile</CardDescription>
                        </div>
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive shrink-0">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete {person.name} and all their associated expenses. This action cannot be undone.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePerson(person.id)}>Delete</AlertDialogAction>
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
                            <button onClick={() => handleDeleteAlias(person.id, alias)} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full opacity-0 group-hover/badge:opacity-100 hover:bg-destructive/20">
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
                        />
                        <Button onClick={() => handleAddAlias(person.id)}>Add</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Defining aliases helps group expenses correctly. (e.g. Bob and Robert)
                    </p>
                </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
