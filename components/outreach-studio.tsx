"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, MessageSquare, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import type { Lead } from "@/types/lead";
import { toOutreachBundle } from "@/lib/outreach";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";

export function OutreachStudio({
  savedLeads,
  onCatalogChange,
}: {
  savedLeads: Lead[];
  onCatalogChange?: () => void | Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | undefined>(savedLeads[0]?.id);
  const [regenBusy, setRegenBusy] = useState(false);

  useEffect(() => {
    if (!savedLeads.length) {
      setSelectedId(undefined);
      return;
    }
    if (!selectedId || !savedLeads.some((l) => l.id === selectedId)) {
      setSelectedId(savedLeads[0]!.id);
    }
  }, [savedLeads, selectedId]);

  const lead = useMemo(
    () => savedLeads.find((l) => l.id === selectedId) ?? null,
    [savedLeads, selectedId]
  );

  const bundle = useMemo(() => (lead ? toOutreachBundle(lead) : null), [lead]);

  const [email, setEmail] = useState(bundle?.email ?? "");
  const [followUp, setFollowUp] = useState(bundle?.followUp ?? "");
  const [call, setCall] = useState(bundle?.call ?? "");
  const [sms, setSms] = useState(bundle?.sms ?? "");

  useEffect(() => {
    if (!bundle) {
      setEmail("");
      setFollowUp("");
      setCall("");
      setSms("");
      return;
    }
    setEmail(bundle.email);
    setFollowUp(bundle.followUp);
    setCall(bundle.call);
    setSms(bundle.sms);
  }, [bundle]);

  async function copyCurrent(tab: "email" | "followup" | "call" | "sms") {
    const text =
      tab === "email"
        ? email
        : tab === "followup"
          ? followUp
          : tab === "call"
            ? call
            : sms;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Clipboard unavailable");
    }
  }

  async function regenerate() {
    const current = lead;
    if (!current) return;
    setRegenBusy(true);
    try {
      const r = await fetch(`/api/leads/${current.id}/regenerate-outreach`, {
        method: "POST",
      });
      const data = (await r.json()) as { lead?: Lead; error?: string };
      if (!r.ok) throw new Error(data.error || "Regenerate failed");
      if (data.lead) {
        setEmail(data.lead.outreachEmail);
        setFollowUp(data.lead.followUpEmail);
        setCall(data.lead.callOpener);
        setSms(data.lead.smsOpener);
      }
      toast.success("Regenerated", {
        description: "Stored in outreach history and updated on the lead record.",
      });
      await onCatalogChange?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Regenerate failed");
    } finally {
      setRegenBusy(false);
    }
  }

  if (!savedLeads.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Save a lead first"
        description="Outreach pulls from your saved list in the database. Save a lead from Search to draft email, call, and SMS versions here."
      />
    );
  }

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-base">Outreach workspace</CardTitle>
            <p className="text-sm text-muted-foreground">
              Pick a saved lead, refine the draft, then copy when you are ready to send.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a lead" />
              </SelectTrigger>
              <SelectContent>
                {savedLeads.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.businessName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="email">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="followup">Follow-up</TabsTrigger>
              <TabsTrigger value="call">Call</TabsTrigger>
              <TabsTrigger value="sms">SMS</TabsTrigger>
            </TabsList>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="gap-2"
                disabled={regenBusy}
                onClick={() => void regenerate()}
              >
                <RefreshCw className={`h-4 w-4 ${regenBusy ? "animate-spin" : ""}`} />
                Regenerate
              </Button>
            </div>
          </div>

          <TabsContent value="email" className="space-y-3">
            <Textarea value={email} onChange={(e) => setEmail(e.target.value)} rows={14} />
            <Button variant="secondary" className="gap-2" onClick={() => copyCurrent("email")}>
              <Copy className="h-4 w-4" />
              Copy email
            </Button>
          </TabsContent>
          <TabsContent value="followup" className="space-y-3">
            <Textarea value={followUp} onChange={(e) => setFollowUp(e.target.value)} rows={12} />
            <Button variant="secondary" className="gap-2" onClick={() => copyCurrent("followup")}>
              <Copy className="h-4 w-4" />
              Copy follow-up
            </Button>
          </TabsContent>
          <TabsContent value="call" className="space-y-3">
            <Textarea value={call} onChange={(e) => setCall(e.target.value)} rows={8} />
            <Button variant="secondary" className="gap-2" onClick={() => copyCurrent("call")}>
              <Copy className="h-4 w-4" />
              Copy call script
            </Button>
          </TabsContent>
          <TabsContent value="sms" className="space-y-3">
            <Textarea value={sms} onChange={(e) => setSms(e.target.value)} rows={6} />
            <Button variant="secondary" className="gap-2" onClick={() => copyCurrent("sms")}>
              <Copy className="h-4 w-4" />
              Copy SMS
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
