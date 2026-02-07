import type { Person, Expense } from '@/lib/types';

export const mainUser: Person = { id: 'me', name: 'You', avatarId: 'avatar-me', aliases: ['Me'] };

export let people: Person[] = [
  { id: '1', name: 'Priya', avatarId: 'avatar-alice', aliases: ['Pri'] },
  { id: '2', name: 'Rohan', avatarId: 'avatar-bob', aliases: ['Ro'] },
  { id: '3', name: 'Sameer', avatarId: 'avatar-charlie' },
  { id: '4', name: 'Anjali', avatarId: 'avatar-dan' },
];

export let expenses: Expense[] = [
  {
    id: 'exp1',
    description: 'Dinner at BBQ Nation',
    category: 'food',
    totalAmount: 3000,
    paidById: 'me',
    date: new Date('2024-07-20').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 1000 },
      { personId: '1', share: 1000 },
      { personId: '2', share: 1000 },
    ],
  },
  {
    id: 'exp2',
    description: 'Movie: "Fighter"',
    category: 'entertainment',
    totalAmount: 900,
    paidById: '1',
    date: new Date('2024-07-21').toISOString(),
    splitType: 'custom',
    participants: [
      { personId: 'me', share: 300 },
      { personId: '1', share: 300 },
      { personId: '3', share: 300 },
    ],
  },
  {
    id: 'exp3',
    description: 'Uber to office',
    category: 'transport',
    totalAmount: 450,
    paidById: 'me',
    date: new Date('2024-07-22').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 225 },
      { personId: '2', share: 225 },
    ],
  },
  {
    id: 'exp4',
    description: 'Groceries for the week',
    category: 'other',
    totalAmount: 2500,
    paidById: '2',
    date: new Date('2024-07-23').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 1250 },
      { personId: '2', share: 1250 },
    ],
  },
  {
    id: 'exp5',
    description: 'Starbucks Coffee',
    category: 'food',
    totalAmount: 800,
    paidById: 'me',
    date: new Date('2024-07-24').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 400 },
      { personId: '3', share: 400 },
    ],
  },
];

export function addExpense(expense: Omit<Expense, 'id'>) {
    const newExpense = { ...expense, id: `exp${Date.now()}`};
    expenses.unshift(newExpense);
    return newExpense;
}

export let allUsers = [mainUser, ...people];

export function addPerson(personData: { name: string; aliases?: string[] }) {
    const newId = `person-${Date.now()}`;
    const avatarIds = ["avatar-alice", "avatar-bob", "avatar-charlie", "avatar-dan"];
    const randomAvatarId = avatarIds[Math.floor(Math.random() * avatarIds.length)];

    const newPerson: Person = { 
        id: newId,
        name: personData.name,
        aliases: personData.aliases || [],
        avatarId: randomAvatarId
    };
    people.push(newPerson);
    allUsers.push(newPerson);
    return newPerson;
}
