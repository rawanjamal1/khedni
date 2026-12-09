import { EmptyState, PageHeader, StatusBadge } from "../components/ui/Surfaces";

export default function Driver() {
  return (
    <main className="driver-preview">
      <PageHeader title="Driver Dashboard" actions={<StatusBadge status="pending">Planned</StatusBadge>} />
      <EmptyState title="Coming soon" detail="Ride publishing and booking requests will appear here."
        to="/passenger" action="Open passenger view" />
    </main>
  );
}
