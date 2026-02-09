import { PersonProfileDetails } from "@/components/person-profile-details";

export default function PersonProfilePage({ params }: { params: { personId: string } }) {
  return (
    <div>
      <PersonProfileDetails personId={params.personId} />
    </div>
  );
}
