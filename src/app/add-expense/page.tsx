import { AddExpenseForm } from "@/components/add-expense-form";
import { allUsers } from "@/lib/data";

export default function AddExpensePage() {
  return (
    <div>
      <AddExpenseForm users={allUsers} />
    </div>
  );
}
