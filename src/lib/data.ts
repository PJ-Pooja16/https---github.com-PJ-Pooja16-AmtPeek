import type { Person, Expense } from '@/lib/types';

// This file acts as a mock database.
// In a real application, you would use a database like Firestore or a REST API.

let mainUser: Person = { id: 'me', name: 'Pooja', avatarId: 'avatar-me', aliases: ['Me', 'POOJA'] };

let people: Person[] = [
  { id: '1', name: 'Nam', avatarId: 'avatar-bob', aliases: ['Namratha'] },
];

let expenses: Expense[] = [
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

let allUsers = [mainUser, ...people];


// --- GETTERS ---
export function getMainUser() {
    return mainUser;
}

export function getPeople() {
    return people;
}

export function getExpenses() {
    return expenses;
}

export function getAllUsers() {
    return allUsers;
}


// --- MUTATIONS ---
export function addExpense(expense: Omit<Expense, 'id'>) {
    const newExpense = { ...expense, id: `exp${Date.now()}`};
    expenses.unshift(newExpense);
    return newExpense;
}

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
    allUsers = [mainUser, ...people];
    return newPerson;
}

export function addAlias(personId: string, alias: string) {
    const person = allUsers.find(p => p.id === personId);
    if (person) {
        if (!person.aliases) {
            person.aliases = [];
        }
        person.aliases.push(alias);
        
        if (personId !== 'me') {
            const personInPeople = people.find(p => p.id === personId);
            if (personInPeople) {
                if (!personInPeople.aliases) {
                    personInPeople.aliases = [];
                }
                personInPeople.aliases.push(alias);
            }
        }
        return {...person};
    }
    return null;
}

export function updatePersonName(personId: string, newName: string) {
    let updatedPerson: Person | null = null;
    allUsers = allUsers.map(p => {
        if (p.id === personId) {
            updatedPerson = { ...p, name: newName };
            return updatedPerson;
        }
        return p;
    });

    if (personId !== 'me') {
        people = people.map(p => {
            if (p.id === personId) {
                return { ...p, name: newName };
            }
            return p;
        });
    }
    return updatedPerson;
}

export function deleteAlias(personId: string, aliasToDelete: string) {
    let updatedPerson: Person | null = null;
    allUsers = allUsers.map(p => {
        if (p.id === personId) {
            const newAliases = p.aliases?.filter(a => a !== aliasToDelete);
            updatedPerson = { ...p, aliases: newAliases };
            return updatedPerson;
        }
        return p;
    });

    if (personId !== 'me') {
        people = people.map(p => {
            if (p.id === personId) {
                 const newAliases = p.aliases?.filter(a => a !== aliasToDelete);
                return { ...p, aliases: newAliases };
            }
            return p;
        });
    }
    return updatedPerson;
}

export function deletePerson(personId: string) {
    people = people.filter(p => p.id !== personId);
    allUsers = allUsers.filter(p => p.id !== personId);
    
    expenses = expenses.filter(e => 
        e.paidById !== personId && !e.participants.some(p => p.personId === personId)
    );
    return true;
}