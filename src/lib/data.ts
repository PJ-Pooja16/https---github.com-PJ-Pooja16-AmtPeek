import type { Person, Expense } from '@/lib/types';

export const mainUser: Person = { id: 'me', name: 'You', avatarId: 'avatar-me', aliases: ['Me'] };

export const people: Person[] = [
  { id: '1', name: 'Alice', avatarId: 'avatar-alice', aliases: ['Ali'] },
  { id: '2', name: 'Bob', avatarId: 'avatar-bob', aliases: ['Robert'] },
  { id: '3', name: 'Charlie', avatarId: 'avatar-charlie' },
];

export let expenses: Expense[] = [
  {
    id: 'exp1',
    description: 'Team Lunch',
    category: 'food',
    totalAmount: 90,
    paidById: 'me',
    date: new Date('2024-07-20').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 30 },
      { personId: '1', share: 30 },
      { personId: '2', share: 30 },
    ],
  },
  {
    id: 'exp2',
    description: 'Movie Tickets',
    category: 'entertainment',
    totalAmount: 45,
    paidById: '1',
    date: new Date('2024-07-21').toISOString(),
    splitType: 'custom',
    participants: [
      { personId: 'me', share: 15 },
      { personId: '1', share: 15 },
      { personId: '3', share: 15 },
    ],
  },
  {
    id: 'exp3',
    description: 'Taxi Ride',
    category: 'transport',
    totalAmount: 25,
    paidById: 'me',
    date: new Date('2024-07-22').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 12.5 },
      { personId: '2', share: 12.5 },
    ],
  },
  {
    id: 'exp4',
    description: 'Groceries',
    category: 'other',
    totalAmount: 120,
    paidById: '2',
    date: new Date('2024-07-23').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 60 },
      { personId: '2', share: 60 },
    ],
  },
  {
    id: 'exp5',
    description: 'Coffee',
    category: 'food',
    totalAmount: 10,
    paidById: 'me',
    date: new Date('2024-07-24').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 5 },
      { personId: '3', share: 5 },
    ],
  },
];

export function addExpense(expense: Omit<Expense, 'id'>) {
    const newExpense = { ...expense, id: `exp${Date.now()}`};
    expenses.unshift(newExpense);
    return newExpense;
}

export const allUsers = [mainUser, ...people];
