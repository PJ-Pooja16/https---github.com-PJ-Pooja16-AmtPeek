import { ContactsList } from "@/components/contacts-list";
import { getPeople, getExpenses, getMainUser } from "@/lib/data";

export default function ContactsPage() {
  const people = getPeople();
  const expenses = getExpenses();
  const mainUser = getMainUser();
  return (
    <div>
      <ContactsList people={people} expenses={expenses} mainUser={mainUser} />
    </div>
  );
}