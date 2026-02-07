import { AddExpenseForm } from "@/components/add-expense-form";
import { getAllUsers } from "@/lib/data";

export default function AddExpensePage() {
  const users = getAllUsers();
  return (
    <div>
      <AddExpenseForm users={users} />
    </div>
  );
}