import { DashboardHeader } from "@/components/dashboard-header";
import { SavedLeadsPanel } from "@/components/saved-leads-panel";

export default function SavedLeadsPage() {
  return (
    <>
      <DashboardHeader
        title="Saved Leads"
        subtitle="Your working shortlist—stored locally in this browser for now."
      />
      <main className="flex-1 p-4 sm:p-6">
        <SavedLeadsPanel />
      </main>
    </>
  );
}
