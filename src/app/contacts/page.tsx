import { ContactsList } from "@/components/contacts-list";
import { people, expenses, mainUser } from "@/lib/data";

export default function ContactsPage() {
  return (
    <div>
      <ContactsList people={people} expenses={expenses} mainUser={mainUser} />
    </div>
  );
}
