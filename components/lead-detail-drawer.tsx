"use client";

import { useState } from "react";
import { Copy, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import type { Lead, LeadPriority } from "@/types/lead";
import type { LeadStatus } from "@/types/enrichment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function priorityVariant(p: LeadPriority): "high" | "medium" | "low" {
  if (p === "High") return "high";
  if (p === "Medium") return "medium";
  return "low";
}

async function copyText(label: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`Copied ${label}`);
  } catch {
    toast.error("Clipboard unavailable");
  }
}

function signalBadges(lead: Lead) {
  const s = lead.signalBreakdown?.signals;
  if (!s) return [];
  const labels: string[] = [];
  if (s.hasWeakDigitalTrust) labels.push("Digital trust gap");
  if (s.hasWeakReviewVolume) labels.push("Light review volume");
  if (s.hasStrongReviews) labels.push("Strong reviews");
  if (s.likelyNeedsSeo) labels.push("SEO upside");
  if (s.likelyNeedsConversionHelp) labels.push("Conversion window");
  if (s.likelyNeedsReputationHelp) labels.push("Reputation lift");
  if (s.likelyNeedsSocialHelp) labels.push("Social polish");
  if (s.hasBookingIntent) labels.push("Booking intent");
  if (s.hasClearCta) labels.push("Clear CTA");
  if (s.hasSeoBasics) labels.push("SEO basics");
  if (s.enrichmentUnknown) labels.push("Site snapshot limited");
  return labels;
}

export function LeadDetailDrawer({
  lead,
  open,
  onOpenChange,
  onSave,
  onUnsave,
  onRegenerate,
  onStatusChange,
  dataSource,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (lead: Lead) => void | Promise<void>;
  onUnsave: (leadId: string) => void | Promise<void>;
  onRegenerate: (leadId: string) => void | Promise<void>;
  onStatusChange?: (lead: Lead, status: LeadStatus) => void | Promise<void>;
  dataSource?: string | null;
}) {
  const [busy, setBusy] = useState(false);

  if (!lead) return null;

  const leadId = lead.id;
  const websiteHref = lead.website
    ? lead.website.startsWith("http")
      ? lead.website
      : `https://${lead.website}`
    : "";

  const badges = signalBadges(lead);
  const contributors = lead.signalBreakdown?.contributors
    ? Object.entries(lead.signalBreakdown.contributors)
        .filter(([k]) => k !== "jitter")
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 6)
    : [];

  const enr = lead.enrichmentData;

  async function runRegenerate() {
    setBusy(true);
    try {
      await onRegenerate(leadId);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Regenerate failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <SheetTitle>{lead.businessName}</SheetTitle>
            {dataSource ? (
              <Badge variant="outline" className="text-[10px] font-normal uppercase">
                {dataSource}
              </Badge>
            ) : null}
            {lead.emailConfidence ? (
              <Badge variant="secondary" className="text-[10px] font-normal capitalize">
                Email conf: {lead.emailConfidence}
              </Badge>
            ) : null}
          </div>
          <SheetDescription>
            {lead.city}, {lead.state} · {lead.niche}
            {lead.category ? ` · ${lead.category}` : ""}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="mt-4 h-[calc(100vh-8.5rem)] pr-4">
          <div className="space-y-5 pb-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={priorityVariant(lead.priority)}>{lead.priority}</Badge>
              <Badge variant="secondary">Score {lead.score}</Badge>
              <Badge variant="outline">{lead.serviceToPitch}</Badge>
              {onStatusChange ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">Status</span>
                  <Select
                    value={lead.status}
                    onValueChange={(v) => void onStatusChange(lead, v as LeadStatus)}
                  >
                    <SelectTrigger className="h-8 w-[140px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <Badge variant="outline" className="capitalize">
                  {lead.status}
                </Badge>
              )}
            </div>

            <div className="rounded-xl border bg-muted/30 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Why this lead matters
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground">{lead.scoreReason}</p>
            </div>

            <div className="rounded-xl border bg-muted/30 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Business overview
              </p>
              <div className="mt-2 space-y-2 text-sm">
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium">{lead.address || "—"}</span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Website</span>
                  {websiteHref ? (
                    <a
                      className="font-medium underline-offset-4 hover:underline"
                      href={websiteHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {lead.website.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    <span className="font-medium">—</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{lead.phone || "—"}</span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{lead.email ?? "Not listed"}</span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Reviews</span>
                  <span className="font-medium">
                    {lead.rating.toFixed(1)} ({lead.reviewCount})
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border bg-card p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Enrichment snapshot
              </p>
              {!enr ? (
                <p className="mt-2 text-xs text-muted-foreground">No enrichment stored.</p>
              ) : !enr.ok ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Site could not be analyzed automatically
                  {enr.error ? ` (${enr.error}).` : "."}
                </p>
              ) : (
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-muted-foreground">
                  <li>Title: {enr.title ?? "—"}</li>
                  <li>Meta description: {enr.metaDescription ? "Present" : "Missing"}</li>
                  <li>Booking language: {enr.hasBookingIntent ? "Detected" : "Not detected"}</li>
                  <li>Clear CTA language: {enr.hasClearCta ? "Detected" : "Not detected"}</li>
                  <li>Form on page: {enr.hasForm ? "Yes" : "No"}</li>
                  <li>SEO basics: {enr.hasSeoBasics ? "Looks solid" : "Thin / unknown"}</li>
                </ul>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Detected weaknesses (directional)
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Derived from listing + lightweight HTML signals—verify before sending.
              </p>
              {badges.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {badges.map((b) => (
                    <Badge key={b} variant="secondary" className="font-normal">
                      {b}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  Signal breakdown will appear here once stored with the lead.
                </p>
              )}
              {contributors.length ? (
                <div className="mt-3 rounded-lg border bg-background/80 p-3 text-xs">
                  <p className="font-semibold text-muted-foreground">Score drivers</p>
                  <ul className="mt-2 space-y-1">
                    {contributors.map(([k, v]) => (
                      <li key={k} className="flex justify-between gap-2 tabular-nums">
                        <span className="text-muted-foreground">{k}</span>
                        <span>{v > 0 ? `+${v}` : v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <Separator />

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="gap-1" disabled={busy} onClick={runRegenerate}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Regenerate outreach
              </Button>
              <span className="flex items-center text-xs text-muted-foreground">
                <Sparkles className="mr-1 h-3.5 w-3.5" />
                Uses your configured outreach provider (mock or OpenAI).
              </span>
            </div>

            <Tabs defaultValue="email">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="followup">Follow-up</TabsTrigger>
                <TabsTrigger value="call">Call</TabsTrigger>
                <TabsTrigger value="sms">SMS</TabsTrigger>
              </TabsList>
              <TabsContent value="email" className="space-y-2">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => copyText("email", lead.outreachEmail)}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border bg-card p-4 text-xs leading-relaxed">
                  {lead.outreachEmail}
                </pre>
              </TabsContent>
              <TabsContent value="followup" className="space-y-2">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => copyText("follow-up email", lead.followUpEmail)}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border bg-card p-4 text-xs leading-relaxed">
                  {lead.followUpEmail || "—"}
                </pre>
              </TabsContent>
              <TabsContent value="call" className="space-y-2">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => copyText("call opener", lead.callOpener)}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed">{lead.callOpener}</div>
              </TabsContent>
              <TabsContent value="sms" className="space-y-2">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => copyText("SMS opener", lead.smsOpener)}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed">{lead.smsOpener}</div>
              </TabsContent>
            </Tabs>

            <div className="flex flex-col gap-2 sm:flex-row">
              {lead.saved ? (
                <Button variant="outline" className="flex-1" onClick={() => void onUnsave(lead.id)}>
                  Remove from saved
                </Button>
              ) : (
                <Button className="flex-1" onClick={() => void onSave(lead)}>
                  Save lead
                </Button>
              )}
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
