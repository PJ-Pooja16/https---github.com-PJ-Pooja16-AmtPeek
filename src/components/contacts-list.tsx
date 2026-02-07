'use client';

import { useState } from 'react';
import { people as initialPeople, addPerson as savePerson, addAlias as saveAlias } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import type { Person } from "@/lib/types";

function AddFriendCard({ onFriendAdded }: { onFriendAdded: (newFriend: Person) => void }) {
  const [name, setName] = useState('');

  const handleAddFriend = () => {
    if (name.trim()) {
      // In a real app, this would be a server action.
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
          currentPeople.map(p => p.id === personId ? { ...p, aliases: updatedPerson.aliases } : p)
        );
        handleAliasInputChange(personId, ''); // Clear input
      }
    }
  };


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <AddFriendCard onFriendAdded={handleFriendAdded} />
      {people.map(person => {
        const avatar = PlaceHolderImages.find(img => img.id === person.avatarId);
        return (
          <Card key={person.id}>
            <CardHeader className="flex flex-row items-center gap-4">
               <Avatar className="h-12 w-12">
                {avatar && <AvatarImage src={avatar.imageUrl} alt={person.name} />}
                <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <CardTitle>{person.name}</CardTitle>
                <CardDescription>Friend Profile</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
                <div>
                    <Label className="text-muted-foreground">Aliases</Label>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                    {person.aliases?.length ? person.aliases.map((alias, index) => (
                        <Badge key={`${alias}-${index}`} variant="secondary">{alias}</Badge>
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
