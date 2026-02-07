import type { LucideProps } from 'lucide-react';
import { Utensils, Car, Ticket, Receipt } from 'lucide-react';

const categoryIconMap: Record<string, React.FC<LucideProps>> = {
  food: Utensils,
  transport: Car,
  entertainment: Ticket,
  other: Receipt,
};

export const getCategoryIcon = (category: string): React.FC<LucideProps> => {
  return categoryIconMap[category.toLowerCase()] || Receipt;
};
