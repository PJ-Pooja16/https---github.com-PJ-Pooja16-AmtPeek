export type Person = {
  id: string;
  name: string;
  avatarId: string;
  aliases?: string[];
};

export type ExpenseCategory = 'food' | 'transport' | 'entertainment' | 'other';

export type Expense = {
  id: string;
  description: string;
  category: ExpenseCategory;
  totalAmount: number;
  paidById: string; // 'me' or a person's ID
  date: string; // ISO date string
  splitType: 'equal' | 'custom';
  participants: {
    personId: string; // 'me' or a person's ID
    share: number;
  }[];
};

export type Balance = {
  person: Person;
  amount: number; // positive: they owe you, negative: you owe them
};
