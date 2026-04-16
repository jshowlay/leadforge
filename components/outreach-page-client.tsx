"use client";

import { useCallback, useEffect, useState } from "react";

import type { Lead } from "@/types/lead";
import { OutreachStudio } from "@/components/outreach-studio";
import { Skeleton } from "@/components/ui/skeleton";

export function OutreachPageClient() {
  const [savedLeads, setSavedLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const r = await fetch("/api/leads/saved");
    const data = (await r.json()) as { leads?: Lead[]; error?: string };
    if (!r.ok) throw new Error(data.error || "Could not load saved leads");
    setSavedLeads(data.leads ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch {
        if (!cancelled) setSavedLeads([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return <OutreachStudio savedLeads={savedLeads} onCatalogChange={load} />;
}
