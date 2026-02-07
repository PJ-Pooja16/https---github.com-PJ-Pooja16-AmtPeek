import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Balance, Expense, Person } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

export function calculateBalances(people: Person[], expenses: Expense[], mainUser: Person): Balance[] {
  const balances: Balance[] = people.map(person => {
    let amount = 0;

    // Expenses where I paid for them
    expenses
      .filter(e => e.paidById === mainUser.id)
      .forEach(e => {
        const participant = e.participants.find(p => p.personId === person.id);
        if (participant) {
          amount += participant.share;
        }
      });

    // Expenses where they paid for me
    expenses
      .filter(e => e.paidById === person.id)
      .forEach(e => {
        const mainUserParticipant = e.participants.find(p => p.personId === mainUser.id);
        if (mainUserParticipant) {
          amount -= mainUserParticipant.share;
        }
      });

    return { person, amount };
  });

  return balances;
}
