import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Balance, Expense, Person } from "./types"
import type { AppUser } from "@/firebase/auth/use-user"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

export function calculateBalances(people: Person[], expenses: Expense[], mainUser: AppUser): Balance[] {
  const balances: Balance[] = people.map(person => {
    let amount = 0;
    if (!mainUser) return { person, amount };

    // Expenses where I paid for them
    expenses
      .filter(e => e.paidById === mainUser.uid)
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
        const mainUserParticipant = e.participants.find(p => p.personId === mainUser.uid);
        if (mainUserParticipant) {
          amount -= mainUserParticipant.share;
        }
      });

    return { person, amount };
  });

  return balances;
}
