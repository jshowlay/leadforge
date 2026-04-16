"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

import type { Lead } from "@/types/lead";
import type { LeadStatus } from "@/types/enrichment";
import { LeadDetailDrawer } from "@/components/lead-detail-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { Bookmark } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function priorityVariant(p: Lead["priority"]) {
  if (p === "High") return "high" as const;
  if (p === "Medium") return "medium" as const;
  return "low" as const;
}

async function readApiError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: string };
    return j.error || res.statusText;
  } catch {
    return res.statusText;
  }
}

export function SavedLeadsPanel() {
  const [savedLeads, setSavedLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/leads/saved");
    const data = (await r.json()) as { leads?: Lead[]; error?: string };
    if (!r.ok) throw new Error(data.error || (await readApiError(r)));
    setSavedLeads(data.leads ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) {
          toast.error(e instanceof Error ? e.message : "Could not load saved leads");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function handleSave(lead: Lead) {
    const r = await fetch(`/api/leads/${lead.id}/save`, { method: "POST" });
    const data = (await r.json()) as { error?: string };
    if (!r.ok) throw new Error(data.error || (await readApiError(r)));
    await load();
    setSelected((cur) => (cur?.id === lead.id ? { ...lead, saved: true } : cur));
    toast.success("Lead saved");
  }

  async function handleUnsave(leadId: string) {
    const r = await fetch(`/api/leads/${leadId}/save`, { method: "DELETE" });
    if (!r.ok && r.status !== 204) {
      throw new Error(await readApiError(r));
    }
    await load();
    setOpen(false);
    setSelected(null);
    toast.message("Removed from saved");
  }

  async function handleRegenerate(leadId: string) {
    const r = await fetch(`/api/leads/${leadId}/regenerate-outreach`, { method: "POST" });
    const data = (await r.json()) as { lead?: Lead; error?: string };
    if (!r.ok) throw new Error(data.error || (await readApiError(r)));
    await load();
    if (data.lead) setSelected(data.lead);
  }

  async function handleStatusChange(lead: Lead, status: LeadStatus) {
    try {
      const r = await fetch(`/api/leads/${lead.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await r.json()) as { lead?: Lead; error?: string };
      if (!r.ok) throw new Error(data.error || (await readApiError(r)));
      if (data.lead) {
        setSavedLeads((prev) => prev.map((l) => (l.id === data.lead!.id ? data.lead! : l)));
        setSelected((cur) => (cur?.id === data.lead!.id ? data.lead! : cur));
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update status");
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!savedLeads.length) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No saved leads yet"
        description="When you find a strong prospect in Search, hit Save to build a shortlist stored in your database."
      />
    );
  }

  return (
    <>
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Saved list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {savedLeads.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-shadow hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{lead.businessName}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lead.city}, {lead.state} · {lead.niche}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant={priorityVariant(lead.priority)}>{lead.priority}</Badge>
                  <span className="tabular-nums">Score {lead.score}</span>
                  <span className="hidden sm:inline">·</span>
                  <span className="truncate">{lead.serviceToPitch}</span>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={() => {
                    setSelected(lead);
                    setOpen(true);
                  }}
                >
                  <Eye className="h-4 w-4" />
                  View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-destructive hover:text-destructive"
                  onClick={() => void handleUnsave(lead.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <LeadDetailDrawer
        lead={selected}
        open={open}
        onOpenChange={setOpen}
        onSave={handleSave}
        onUnsave={handleUnsave}
        onRegenerate={handleRegenerate}
        onStatusChange={handleStatusChange}
        dataSource={selected?.source}
      />
    </>
  );
}
