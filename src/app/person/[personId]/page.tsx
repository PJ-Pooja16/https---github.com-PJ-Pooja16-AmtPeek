import { PersonProfileDetails } from "@/components/person-profile-details";
import { allUsers, expenses } from "@/lib/data";

export default function PersonProfilePage({ params }: { params: { personId: string } }) {
  return (
    <div>
      <PersonProfileDetails personId={params.personId} allUsers={allUsers} expenses={expenses} />
    </div>
  );
}
