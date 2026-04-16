import { DashboardHeader } from "@/components/dashboard-header";
import { LeadSearchWorkspace } from "@/components/lead-search-workspace";

export default function DashboardHomePage() {
  return (
    <>
      <DashboardHeader
        title="Search Leads"
        subtitle="Discover local prospects, score opportunity, and draft outreach in one flow."
      />
      <main className="flex-1 space-y-6 p-4 sm:p-6">
        <LeadSearchWorkspace />
      </main>
    </>
  );
}
