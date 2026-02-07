import type { Person, Expense } from '@/lib/types';

export const mainUser: Person = { id: 'me', name: 'Pooja', avatarId: 'avatar-me', aliases: ['Me', 'POOJA'] };

export let people: Person[] = [
  { id: '1', name: 'Nam', avatarId: 'avatar-bob', aliases: [] },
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
      { personId: 'me', share: 75 },
      { personId: '1', share: 75 },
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
      { personId: 'me', share: 57.5 },
      { personId: '1', share: 57.5 },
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
    const avatarIds = ["avatar-alice", "avatar-bob", "avatar-dan"];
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

export function addAlias(personId: string, alias: string) {
    const person = allUsers.find(p => p.id === personId);
    if (person) {
        if (!person.aliases) {
            person.aliases = [];
        }
        person.aliases.push(alias);
        
        // also update the 'people' array if it's not the main user
        if (personId !== 'me') {
            const personInPeople = people.find(p => p.id === personId);
            if (personInPeople) {
                if (!personInPeople.aliases) {
                    personInPeople.aliases = [];
                }
                personInPeople.aliases.push(alias);
            }
        }
        return person;
    }
    return null;
}
