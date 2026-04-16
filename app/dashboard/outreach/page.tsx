import { DashboardHeader } from "@/components/dashboard-header";
import { OutreachPageClient } from "@/components/outreach-page-client";

export default function OutreachPage() {
  return (
    <>
      <DashboardHeader
        title="Outreach"
        subtitle="Polish drafts before you send—email, call, and SMS in one place."
      />
      <main className="flex-1 p-4 sm:p-6">
        <OutreachPageClient />
      </main>
    </>
  );
}
