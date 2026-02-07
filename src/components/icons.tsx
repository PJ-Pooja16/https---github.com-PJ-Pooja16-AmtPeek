import type { LucideProps } from 'lucide-react';
import { Utensils, Car, Ticket, Receipt } from 'lucide-react';
import type { ExpenseCategory } from '@/lib/types';

export const categoryIcons: Record<ExpenseCategory, React.FC<LucideProps>> = {
  food: Utensils,
  transport: Car,
  entertainment: Ticket,
  other: Receipt,
};
