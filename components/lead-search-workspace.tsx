"use client";

import { useCallback, useEffect, useRef, useState, useMemo, useTransition } from "react";
import {
  AlertTriangle,
  BarChart3,
  Download,
  Flame,
  Mail,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import type { Lead, SearchInput } from "@/types/lead";
import type { LeadStatus } from "@/types/enrichment";
import type { RecentSearchItem, SearchResponse } from "@/types/api";
import { leadsToCsv, downloadCsv } from "@/lib/utils/csv";
import { SearchForm, DEFAULT_SEARCH } from "@/components/search-form";
import { StatCard } from "@/components/stat-card";
import { LeadTable } from "@/components/lead-table";
import { LeadDetailDrawer } from "@/components/lead-detail-drawer";
import { EmptyState } from "@/components/empty-state";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { SearchHistoryCard } from "@/components/search-history-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const PAGE_SIZE = 25;

export function LeadSearchWorkspace() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [listMeta, setListMeta] = useState<{ page: number; limit: number; total: number }>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
  });
  const [currentSearchId, setCurrentSearchId] = useState<string | null>(null);
  const [searchMeta, setSearchMeta] = useState<{ source: string; createdAt: string } | null>(
    null
  );
  const [activeInput, setActiveInput] = useState<SearchInput>(DEFAULT_SEARCH);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [history, setHistory] = useState<RecentSearchItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [sort, setSort] = useState<"score" | "rating" | "reviews">("score");
  const [priorityFilter, setPriorityFilter] = useState<"all" | "High" | "Medium" | "Low">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [pending, startTransition] = useTransition();
  const skipSortRefetch = useRef(true);

  const applySearchResponse = useCallback((data: SearchResponse) => {
    setLeads(data.leads);
    setCurrentSearchId(data.search.id);
    setSearchMeta({ source: data.search.source, createdAt: data.search.createdAt });
    setActiveInput({
      niche: data.search.niche,
      city: data.search.city,
      state: data.search.state,
      count: data.search.requestedCount,
    });
    if (data.meta) {
      setListMeta({
        page: data.meta.page,
        limit: data.meta.limit,
        total: data.meta.total,
      });
    } else {
      setListMeta({ page: 1, limit: data.leads.length || PAGE_SIZE, total: data.leads.length });
    }
    setSelectedIds(new Set());
    skipSortRefetch.current = true;
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const r = await fetch("/api/searches/recent");
      const data = (await r.json()) as { searches?: RecentSearchItem[]; error?: string };
      if (!r.ok) throw new Error(data.error || "Could not load history");
      setHistory(data.searches ?? []);
    } catch {
      /* ignore secondary failures */
    }
  }, []);

  const loadSearch = useCallback(
    async (id: string, opts?: { page?: number }) => {
      const p = opts?.page ?? page;
      const qs = new URLSearchParams({
        sort,
        limit: String(PAGE_SIZE),
        page: String(p),
      });
      if (priorityFilter !== "all") qs.set("priority", priorityFilter);
      if (statusFilter !== "all") qs.set("status", statusFilter);
      const r = await fetch(`/api/searches/${id}?${qs.toString()}`);
      const data = (await r.json()) as SearchResponse & { error?: string };
      if (!r.ok) throw new Error(data.error || "Could not load search");
      applySearchResponse(data as SearchResponse);
    },
    [applySearchResponse, sort, priorityFilter, statusFilter, page]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setHistoryLoading(true);
      setConnectionError(null);
      try {
        const r = await fetch("/api/searches/recent");
        const data = (await r.json()) as { searches?: RecentSearchItem[]; error?: string };
        if (!r.ok) throw new Error(data.error || "Could not load recent searches");
        if (cancelled) return;
        setHistory(data.searches ?? []);
        const first = data.searches?.[0];
        if (first) {
          const qs = new URLSearchParams({
            sort: "score",
            limit: String(PAGE_SIZE),
            page: "1",
          });
          const r2 = await fetch(`/api/searches/${first.id}?${qs.toString()}`);
          const d2 = (await r2.json()) as SearchResponse & { error?: string };
          if (!r2.ok) throw new Error(d2.error || "Could not load latest search");
          if (cancelled) return;
          setPage(1);
          applySearchResponse(d2 as SearchResponse);
        }
      } catch (e) {
        if (!cancelled) {
          setConnectionError(e instanceof Error ? e.message : "Something went wrong");
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applySearchResponse]);

  useEffect(() => {
    setPage(1);
  }, [sort, priorityFilter, statusFilter]);

  useEffect(() => {
    if (!currentSearchId) return;
    if (skipSortRefetch.current) {
      skipSortRefetch.current = false;
      return;
    }
    startTransition(async () => {
      try {
        await loadSearch(currentSearchId, { page });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not refresh results");
      }
    });
  }, [sort, priorityFilter, statusFilter, page, currentSearchId, loadSearch]);

  const summary = useMemo(() => {
    const total = leads.length;
    const high = leads.filter((l) => l.priority === "High").length;
    const avg = total === 0 ? 0 : leads.reduce((acc, l) => acc + l.score, 0) / total;
    const emails = leads.filter((l) => !!l.email).length;
    return { total, high, avg, emails };
  }, [leads]);

  const totalPages = Math.max(1, Math.ceil(listMeta.total / listMeta.limit));

  function mergeLead(next: Lead) {
    setLeads((prev) => prev.map((l) => (l.id === next.id ? next : l)));
    setSelected((cur) => (cur?.id === next.id ? next : cur));
  }

  async function runSearch(input: SearchInput) {
    setConnectionError(null);
    startTransition(async () => {
      try {
        const r = await fetch("/api/searches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            niche: input.niche,
            city: input.city,
            state: input.state,
            requestedCount: input.count,
          }),
        });
        const data = (await r.json()) as SearchResponse & { error?: string; details?: unknown };
        if (r.status === 429) {
          throw new Error(data.error || "Slow down—same search was just requested.");
        }
        if (!r.ok) throw new Error(data.error || "Search failed");
        setPage(1);
        applySearchResponse(data as SearchResponse);
        await refreshHistory();
        toast.success("Search complete", {
          description: `${data.leads.length} leads stored for this run.`,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Search failed";
        setConnectionError(msg);
        toast.error(msg);
      }
    });
  }

  async function pickHistory(id: string) {
    setConnectionError(null);
    setPage(1);
    startTransition(async () => {
      try {
        const qs = new URLSearchParams({
          sort,
          limit: String(PAGE_SIZE),
          page: "1",
        });
        if (priorityFilter !== "all") qs.set("priority", priorityFilter);
        if (statusFilter !== "all") qs.set("status", statusFilter);
        const r = await fetch(`/api/searches/${id}?${qs.toString()}`);
        const data = (await r.json()) as SearchResponse & { error?: string };
        if (!r.ok) throw new Error(data.error || "Could not load search");
        applySearchResponse(data as SearchResponse);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not load search");
      }
    });
  }

  async function handleSave(lead: Lead) {
    try {
      const r = await fetch(`/api/leads/${lead.id}/save`, { method: "POST" });
      const data = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(data.error || "Save failed");
      mergeLead({ ...lead, saved: true });
      toast.success("Lead saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
  }

  async function handleUnsave(leadId: string) {
    try {
      const r = await fetch(`/api/leads/${leadId}/save`, { method: "DELETE" });
      if (!r.ok && r.status !== 204) {
        const errBody = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || r.statusText);
      }
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, saved: false } : l))
      );
      setSelected((cur) => (cur?.id === leadId ? { ...cur, saved: false } : cur));
      toast.message("Removed from saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unsave failed");
    }
  }

  async function handleRegenerate(leadId: string) {
    const r = await fetch(`/api/leads/${leadId}/regenerate-outreach`, { method: "POST" });
    const data = (await r.json()) as { lead?: Lead; error?: string };
    if (!r.ok) throw new Error(data.error || "Could not regenerate outreach");
    if (data.lead) mergeLead(data.lead);
    toast.success("Outreach refreshed");
  }

  async function handleStatusChange(lead: Lead, status: LeadStatus) {
    try {
      const r = await fetch(`/api/leads/${lead.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await r.json()) as { lead?: Lead; error?: string };
      if (!r.ok) throw new Error(data.error || "Could not update status");
      if (data.lead) mergeLead(data.lead);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Status update failed");
    }
  }

  function toggleSelect(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAll(checked: boolean) {
    if (!checked) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(leads.map((l) => l.id)));
  }

  async function bulkOutreach() {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    startTransition(async () => {
      try {
        const r = await fetch("/api/leads/bulk-outreach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leadIds: ids }),
        });
        const data = (await r.json()) as {
          results?: { leadId: string; ok: boolean; error?: string }[];
          error?: string;
        };
        if (!r.ok) throw new Error(data.error || "Bulk outreach failed");
        const ok = data.results?.filter((x) => x.ok).length ?? 0;
        toast.success(`Outreach generated for ${ok}/${ids.length} leads`);
        if (currentSearchId) await loadSearch(currentSearchId, { page });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Bulk outreach failed");
      }
    });
  }

  async function bulkSave() {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    try {
      const r = await fetch("/api/leads/bulk-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadIds: ids }),
      });
      const data = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(data.error || "Bulk save failed");
      setLeads((prev) =>
        prev.map((l) => (selectedIds.has(l.id) ? { ...l, saved: true } : l))
      );
      setSelected((cur) => (cur && selectedIds.has(cur.id) ? { ...cur, saved: true } : cur));
      toast.success("Leads saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Bulk save failed");
    }
  }

  function exportCsv(slice?: Lead[]) {
    const rows = slice ?? leads;
    const csv = leadsToCsv(rows);
    downloadCsv(
      `leadforge-${activeInput.city}-${activeInput.state}-${new Date().toISOString().slice(0, 10)}.csv`,
      csv
    );
  }

  function exportSelectedCsv() {
    const rows = leads.filter((l) => selectedIds.has(l.id));
    if (!rows.length) {
      toast.message("Select at least one lead");
      return;
    }
    exportCsv(rows);
  }

  return (
    <div className="space-y-6 pb-10">
      {connectionError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Connection issue</p>
              <p className="text-xs opacity-90">{connectionError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-amber-300 bg-white"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      ) : null}

      {selectedIds.size ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 font-medium">
            <Sparkles className="h-4 w-4" />
            {selectedIds.size} selected
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" className="gap-1" onClick={() => void bulkOutreach()} disabled={pending}>
              Bulk outreach
            </Button>
            <Button size="sm" variant="outline" onClick={() => void bulkSave()}>
              Bulk save
            </Button>
            <Button size="sm" variant="outline" className="gap-1" onClick={exportSelectedCsv}>
              <Download className="h-4 w-4" />
              Export selected
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>
              Clear
            </Button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <SearchForm
          key={`${activeInput.niche}|${activeInput.city}|${activeInput.state}|${activeInput.count}`}
          defaultValues={activeInput}
          onSubmit={runSearch}
          isLoading={pending}
        />
        <SearchHistoryCard
          items={history}
          loading={historyLoading}
          onSelect={(id) => void pickHistory(id)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <p className="text-sm font-medium">Results</p>
            <p className="text-xs text-muted-foreground">
              Searches run on the server and persist to your database.
            </p>
          </div>
          {searchMeta ? (
            <Badge variant="secondary" className="font-normal">
              Source: {searchMeta.source}
            </Badge>
          ) : null}
        </div>
        <Button variant="outline" className="gap-2" onClick={() => exportCsv()} disabled={!leads.length}>
          <Download className="h-4 w-4" />
          Export CSV (page)
        </Button>
      </div>

      {currentSearchId ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-end">
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label className="text-xs">Sort by</Label>
              <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Score</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="reviews">Review count</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Priority filter</Label>
              <Select
                value={priorityFilter}
                onValueChange={(v) => setPriorityFilter(v as typeof priorityFilter)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Pipeline</Label>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="replied">Replied</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground sm:col-span-2 lg:col-span-1">
              <Label className="text-xs">Pagination</Label>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || pending}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <span className="tabular-nums">
                  Page {page} / {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || pending}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
                <span className="text-muted-foreground">
                  {listMeta.total} total (filters apply)
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {pending ? (
        <LoadingSkeleton />
      ) : leads.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="On this page" value={summary.total} icon={Target} />
            <StatCard label="High priority" value={summary.high} icon={Flame} />
            <StatCard label="Avg score (page)" value={summary.avg} icon={BarChart3} decimals={1} />
            <StatCard label="Emails (page)" value={summary.emails} icon={Mail} />
          </div>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lead list</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <LeadTable
                leads={leads}
                onSave={handleSave}
                isSaved={(id) => !!leads.find((l) => l.id === id)?.saved}
                onView={(lead) => {
                  setSelected(lead);
                  setDrawerOpen(true);
                }}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
                onStatusChange={handleStatusChange}
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <EmptyState
          icon={Target}
          title="No leads in this workspace yet"
          description="Run a search to generate leads on the server, score them, and store outreach drafts in your database."
        />
      )}

      <LeadDetailDrawer
        lead={selected}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSave={handleSave}
        onUnsave={handleUnsave}
        onRegenerate={handleRegenerate}
        onStatusChange={handleStatusChange}
        dataSource={searchMeta?.source}
      />
    </div>
  );
}
