import { people } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

export function ContactsList() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                <CardDescription>Contact Profile</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
                <div>
                    <Label className="text-muted-foreground">Aliases</Label>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                    {person.aliases?.length ? person.aliases.map(alias => (
                        <Badge key={alias} variant="secondary">{alias}</Badge>
                    )) : <p className="text-sm text-muted-foreground">No aliases defined.</p>}
                    </div>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor={`alias-input-${person.id}`}>Add New Alias</Label>
                    <div className="flex gap-2">
                        <Input id={`alias-input-${person.id}`} placeholder="e.g., Rob" disabled/>
                        <Button disabled>Add</Button>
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
