import type { Person, Expense } from '@/lib/types';

export const mainUser: Person = { id: 'me', name: 'Pooja', avatarId: 'avatar-me', aliases: ['Me', 'POOJA'] };

export let people: Person[] = [
  { id: '1', name: 'Nam', avatarId: 'avatar-bob' },
  { id: '2', name: 'Hrushi', avatarId: 'avatar-charlie' },
];

export let expenses: Expense[] = [
  {
    id: 'exp1',
    description: 'Metro',
    category: 'transport',
    totalAmount: 150,
    paidById: 'me',
    date: new Date('2024-07-25').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 50 },
      { personId: '1', share: 50 },
      { personId: '2', share: 50 },
    ],
  },
  {
    id: 'exp2',
    description: 'Dosa',
    category: 'food',
    totalAmount: 115,
    paidById: '1',
    date: new Date('2024-07-26').toISOString(),
    splitType: 'equal',
    participants: [
      { personId: 'me', share: 115 / 3 },
      { personId: '1', share: 115 / 3 },
      { personId: '2', share: 115 / 3 },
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
