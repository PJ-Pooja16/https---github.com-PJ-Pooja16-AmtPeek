'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createExpenseAction, addPersonAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectSeparator } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, UserPlus } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { allUsers } from '@/lib/data';
import { formatCurrency } from '@/lib/utils';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  totalAmount: z.coerce.number().positive('Amount must be positive.'),
  category: z.string().min(1, 'Category is required.'),
  paidById: z.string().min(1, 'Payer is required.'),
  date: z.date(),
  splitType: z.enum(['equal', 'custom']),
  participants: z.array(z.string()).min(1, 'Select at least one participant.'),
});

type FormValues = z.infer<typeof formSchema>;

export function AddExpenseForm() {
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [participants, setParticipants] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Record<string, number>>({});
  const [newFriendName, setNewFriendName] = useState('');
  const [isAddFriendDialogOpen, setAddFriendDialogOpen] = useState(false);

  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      totalAmount: 0,
      category: '',
      paidById: 'me',
      date: new Date(),
      splitType: 'equal',
      participants: [],
    },
  });

  const totalAmount = form.watch('totalAmount');
  const paidById = form.watch('paidById');

  const handleParticipantChange = (personId: string) => {
    const newParticipants = participants.includes(personId)
      ? participants.filter(p => p !== personId)
      : [...participants, personId];
    setParticipants(newParticipants);
    form.setValue('participants', newParticipants);
    updateSplits(newParticipants, splitType, totalAmount);
  };
  
  const handleSplitTypeChange = (type: 'equal' | 'custom') => {
    setSplitType(type);
    form.setValue('splitType', type);
    updateSplits(participants, type, totalAmount);
  }

  const updateSplits = (currentParticipants: string[], type: 'equal' | 'custom', amount: number) => {
    if (type === 'equal') {
      const share = currentParticipants.length > 0 ? amount / currentParticipants.length : 0;
      const newSplits: Record<string, number> = {};
      currentParticipants.forEach(p => {
        newSplits[p] = share;
      });
      setCustomSplits(newSplits);
    } else {
      const newSplits: Record<string, number> = {};
       currentParticipants.forEach(p => {
        newSplits[p] = customSplits[p] || 0;
      });
      setCustomSplits(newSplits);
    }
  }

  const handleCustomSplitChange = (personId: string, value: string) => {
    const newSplits = { ...customSplits, [personId]: parseFloat(value) || 0 };
    setCustomSplits(newSplits);
  };

  const handleAddFriend = () => {
    if (newFriendName.trim()) {
      startTransition(async () => {
        const result = await addPersonAction(newFriendName.trim());
        if (result.success) {
          toast({ title: "Friend added", description: `'${newFriendName}' is now available.` });
          setNewFriendName('');
          setAddFriendDialogOpen(false);
          router.refresh();
        } else {
          toast({ variant: 'destructive', title: 'Error', description: result.error });
        }
      });
    }
  };

  const currentCustomTotal = Object.values(customSplits).reduce((sum, val) => sum + val, 0);
  const isCustomSplitValid = Math.abs(currentCustomTotal - totalAmount) < 0.01;

  const onSubmit = () => {
    startTransition(async () => {
      const values = form.getValues();
      const formData = new FormData();
      formData.append('description', values.description);
      formData.append('totalAmount', values.totalAmount.toString());
      formData.append('category', values.category);
      formData.append('paidById', values.paidById);
      formData.append('date', values.date.toISOString());
      formData.append('splitType', splitType);
      values.participants.forEach(p => formData.append('participants', p));
      
      if(splitType === 'custom') {
        formData.append('customSplits', JSON.stringify(customSplits));
      }

      const result = await createExpenseAction(formData);

      if (result.success) {
        toast({ title: 'Success', description: 'Expense added successfully.' });
        router.push('/');
      } else {
        const error = result.error;
        let errorMessage = 'An error occurred.';
        if (error) {
          if (error.customSplits) {
            errorMessage = error.customSplits[0];
          } else {
            const firstErrorField = Object.keys(error)[0] as keyof typeof error;
            errorMessage = error[firstErrorField]?.[0] || 'Please check your inputs.';
          }
        }
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
      }
    });
  };

  return (
    <form action={onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>New Expense Details</CardTitle>
          <CardDescription>Enter the details of your shared expense.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid md:grid-cols-2 gap-4">
             <div className="grid gap-2">
                <Label htmlFor="paidById">Paid By</Label>
                <Select onValueChange={(value) => {
                  if (value === '--add-new--') {
                    setAddFriendDialogOpen(true);
                  } else {
                    form.setValue('paidById', value);
                  }
                }} value={paidById}>
                    <SelectTrigger><SelectValue placeholder="Who paid?" /></SelectTrigger>
                    <SelectContent>
                        {allUsers.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                        <SelectSeparator />
                        <SelectItem value="--add-new--" className="text-primary focus:text-primary">
                          <div className="flex items-center">
                              <UserPlus className="mr-2 h-4 w-4" />
                              <span>Add new friend...</span>
                          </div>
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="totalAmount">Total Amount</Label>
              <Input id="totalAmount" type="number" step="0.01" {...form.register('totalAmount')} onBlur={(e) => updateSplits(participants, splitType, parseFloat(e.target.value) || 0)} />
              {form.formState.errors.totalAmount && <p className="text-sm text-destructive">{form.formState.errors.totalAmount.message}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">For what?</Label>
            <Input id="description" {...form.register('description')} placeholder="e.g. Dinner, Movie tickets" />
            {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
             <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" {...form.register('category')} placeholder="e.g. Food, Transport" />
                {form.formState.errors.category && <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "justify-start text-left font-normal",
                      !form.watch('date') && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch('date') ? format(form.watch('date'), "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.watch('date')}
                    onSelect={(date) => date && form.setValue('date', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <Label>Participants</Label>
                  {participants.length > 0 && (
                    <Badge variant="secondary">{participants.length} selected</Badge>
                  )}
                </div>
                <div className="grid gap-2">
                  {allUsers.map(p => (
                    <div key={p.id} className="flex items-center space-x-2">
                      <Checkbox id={`participant-${p.id}`} onCheckedChange={() => handleParticipantChange(p.id)} checked={participants.includes(p.id)} />
                      <label htmlFor={`participant-${p.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {p.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <Button type="button" variant="outline" onClick={() => setAddFriendDialogOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" /> Add New Friend
              </Button>
            </div>
            <div className="grid gap-4">
              <div className="grid gap-2">
                  <Label>Split type</Label>
                  <RadioGroup defaultValue="equal" onValueChange={handleSplitTypeChange} className="flex gap-4">
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="equal" id="equal" />
                          <Label htmlFor="equal">Equal</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="custom" id="custom" />
                          <Label htmlFor="custom">Custom</Label>
                      </div>
                  </RadioGroup>
              </div>

              {participants.length > 0 && (
                <div className='grid gap-2'>
                    <Label>Split Details</Label>
                    <div className="grid gap-2">
                    {participants.map(pId => {
                        const person = allUsers.find(p => p.id === pId);
                        if (!person) return null;
                        return (
                        <div key={pId} className="flex items-center justify-between gap-2">
                            <span>{person.name}</span>
                            <Input 
                                type="number" 
                                step="0.01" 
                                className="w-28"
                                value={customSplits[pId]?.toFixed(2) || '0.00'}
                                onChange={(e) => handleCustomSplitChange(pId, e.target.value)}
                                readOnly={splitType === 'equal'}
                            />
                        </div>
                        );
                    })}
                    </div>
                    {splitType === 'custom' && (
                        <div className={cn("text-sm mt-2", isCustomSplitValid ? "text-muted-foreground" : "text-destructive")}>
                            Total: {formatCurrency(currentCustomTotal)} / {formatCurrency(totalAmount)}
                        </div>
                    )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isPending || (splitType === 'custom' && !isCustomSplitValid)}>
            {isPending ? 'Adding...' : 'Add Expense'}
          </Button>
        </CardFooter>
      </Card>
      <Dialog open={isAddFriendDialogOpen} onOpenChange={setAddFriendDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add a new friend</DialogTitle>
                <DialogDescription>
                    Enter the name of the new person you want to add. They will be available as a payer and participant.
                </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2 py-4">
                <Input 
                    placeholder="Friend's Name" 
                    value={newFriendName} 
                    onChange={(e) => setNewFriendName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddFriend() }}
                />
                <Button type="button" onClick={handleAddFriend} disabled={isPending}>{isPending ? 'Adding...' : 'Add'}</Button>
            </div>
        </DialogContent>
      </Dialog>
    </form>
  );
}
