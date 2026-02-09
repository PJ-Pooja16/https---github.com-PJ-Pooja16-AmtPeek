export type Person = {
  id: string;
  name: string;
  avatarId: string;
  aliases?: string[];
};

export type ExpenseCategory = string;

export type Expense = {
  id: string;
  description: string;
  category: ExpenseCategory;
  totalAmount: number;
  paidById: string; 
  date: string; // ISO date string
  splitType: 'equal' | 'custom';
  participants: {
    personId: string;
    share: number;
  }[];
  participantIds: string[];
  ownerId: string;
};

export type Balance = {
  person: Person;
  amount: number; // positive: they owe you, negative: you owe them
};
