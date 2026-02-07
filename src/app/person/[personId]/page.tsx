import { PersonProfileDetails } from "@/components/person-profile-details";
import { getAllUsers, getExpenses } from "@/lib/data";

export default function PersonProfilePage({ params }: { params: { personId: string } }) {
  const allUsers = getAllUsers();
  const expenses = getExpenses();
  return (
    <div>
      <PersonProfileDetails personId={params.personId} allUsers={allUsers} expenses={expenses} />
    </div>
  );
}