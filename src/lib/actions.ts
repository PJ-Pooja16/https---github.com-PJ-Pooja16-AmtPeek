'use server';

import { z } from 'zod';
import {
  addExpense,
  addPerson,
  updatePersonName,
  addAlias,
  deleteAlias,
  deletePerson,
} from './data';
import { revalidatePath } from 'next/cache';

const expenseSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  totalAmount: z.coerce.number().gt(0, 'Amount must be greater than 0.'),
  category: z.string().min(1, 'Category is required.'),
  paidById: z.string(),
  date: z.string(),
  splitType: z.enum(['equal', 'custom']),
  participants: z.array(z.string()).min(1, 'At least one participant is required.'),
  customSplits: z.record(z.coerce.number()).optional(),
});

function revalidateAll() {
  revalidatePath('/');
  revalidatePath('/add-expense');
  revalidatePath('/contacts');
  revalidatePath('/person', 'layout');
}

export async function createExpenseAction(data: FormData) {
  const parsed = expenseSchema.safeParse({
    description: data.get('description'),
    totalAmount: data.get('totalAmount'),
    category: data.get('category'),
    paidById: data.get('paidById'),
    date: new Date(data.get('date') as string).toISOString(),
    splitType: data.get('splitType'),
    participants: data.getAll('participants'),
    customSplits: JSON.parse((data.get('customSplits') as string) || '{}'),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const { description, totalAmount, category, paidById, date, splitType, participants, customSplits } = parsed.data;

  const uniqueParticipantIds = [...new Set(participants)];

  let expenseParticipants: { personId: string; share: number }[] = [];

  if (splitType === 'equal') {
    const share = totalAmount / uniqueParticipantIds.length;
    expenseParticipants = uniqueParticipantIds.map(id => ({ personId: id, share }));
  } else {
    if (!customSplits) {
      return { success: false, error: { customSplits: ['Custom splits are required.'] } };
    }
    const totalCustomSplit = Object.values(customSplits).reduce((sum, amount) => sum + amount, 0);
    if (Math.abs(totalCustomSplit - totalAmount) > 0.01) {
      return {
        success: false,
        error: { customSplits: [`Custom splits must sum up to ${totalAmount}. Current sum: ${totalCustomSplit}`] },
      };
    }
    expenseParticipants = Object.entries(customSplits).map(([personId, share]) => ({ personId, share }));
  }

  addExpense({
    description,
    totalAmount,
    category,
    paidById,
    date,
    splitType,
    participants: expenseParticipants,
  });

  revalidateAll();

  return { success: true };
}

export async function addPersonAction(name: string) {
  if (!name || !name.trim()) {
    return { success: false, error: 'Name cannot be empty.' };
  }

  const newPerson = addPerson({ name: name.trim() });

  revalidateAll();

  return { success: true, newPerson };
}


export async function updatePersonNameAction(personId: string, newName: string) {
  if (!newName || !newName.trim()) {
    return { success: false, error: 'Name cannot be empty.' };
  }
  updatePersonName(personId, newName.trim());
  revalidateAll();
  return { success: true };
}

export async function addAliasAction(personId: string, alias: string) {
  if (!alias || !alias.trim()) {
    return { success: false, error: 'Alias cannot be empty.' };
  }
  addAlias(personId, alias.trim());
  revalidateAll();
  return { success: true };
}

export async function deleteAliasAction(personId: string, alias: string) {
  deleteAlias(personId, alias);
  revalidateAll();
  return { success: true };
}

export async function deletePersonAction(personId: string) {
  deletePerson(personId);
  revalidateAll();
  return { success: true };
}
