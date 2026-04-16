"use client";

import type { Lead, LeadPriority } from "@/types/lead";
import type { LeadStatus } from "@/types/enrichment";
import { Badge } from "@/components/ui/badge";
import { LeadRowActions } from "@/components/lead-row-actions";
import { cn } from "@/lib/utils";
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

function statusVariant(s: LeadStatus): "secondary" | "outline" | "default" {
  if (s === "new") return "secondary";
  if (s === "contacted") return "outline";
  if (s === "replied") return "default";
  return "outline";
}

function EmailConfBadge({ c }: { c: Lead["emailConfidence"] }) {
  if (!c) return <span className="text-muted-foreground">—</span>;
  const label = c === "high" ? "High" : c === "medium" ? "Med" : "Low";
  return (
    <Badge variant="outline" className="font-normal capitalize">
      {label}
    </Badge>
  );
}

export function LeadTable({
  leads,
  onView,
  onSave,
  isSaved,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onStatusChange,
}: {
  leads: Lead[];
  onView: (lead: Lead) => void;
  onSave: (lead: Lead) => void;
  isSaved: (id: string) => boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string, next: boolean) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onStatusChange: (lead: Lead, status: LeadStatus) => void | Promise<void>;
}) {
  const allSelected = leads.length > 0 && leads.every((l) => selectedIds.has(l.id));

  return (
    <div className="space-y-4">
      <div className="hidden rounded-2xl border border-border/80 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-left text-sm">
            <thead className="border-b bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-medium">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-input"
                    checked={allSelected}
                    onChange={(e) => onToggleSelectAll(e.target.checked)}
                    aria-label="Select all on page"
                  />
                </th>
                <th className="px-4 py-3 font-medium">Business</th>
                <th className="px-4 py-3 font-medium">Address</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Website</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Conf.</th>
                <th className="px-4 py-3 font-medium">Src</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Reviews</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border border-input"
                      checked={selectedIds.has(lead.id)}
                      onChange={(e) => onToggleSelect(lead.id, e.target.checked)}
                      aria-label={`Select ${lead.businessName}`}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{lead.businessName}</td>
                  <td className="max-w-[200px] px-4 py-3 text-muted-foreground">
                    <span className="line-clamp-2">{lead.address || "—"}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.category || "—"}</td>
                  <td className="px-4 py-3">
                    {lead.website ? (
                      <a
                        className="text-primary underline-offset-4 hover:underline"
                        href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lead.website.replace(/^https?:\/\//, "")}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {lead.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    <EmailConfBadge c={lead.emailConfidence} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-[10px] font-normal uppercase">
                      {lead.source ?? "—"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{lead.rating.toFixed(1)}</td>
                  <td className="px-4 py-3 tabular-nums">{lead.reviewCount}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{lead.score}</td>
                  <td className="px-4 py-3">
                    <Badge variant={priorityVariant(lead.priority)}>{lead.priority}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      value={lead.status}
                      onValueChange={(v) => void onStatusChange(lead, v as LeadStatus)}
                    >
                      <SelectTrigger className="h-8 w-[128px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="replied">Replied</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.serviceToPitch}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <LeadRowActions
                        lead={lead}
                        onView={onView}
                        onSave={onSave}
                        saved={isSaved(lead.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-3 lg:hidden">
        {leads.map((lead) => (
          <div
            key={lead.id}
            className={cn(
              "rounded-2xl border border-border/80 bg-card p-4 shadow-sm",
              "transition-shadow hover:shadow-md"
            )}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border border-input"
                checked={selectedIds.has(lead.id)}
                onChange={(e) => onToggleSelect(lead.id, e.target.checked)}
                aria-label={`Select ${lead.businessName}`}
              />
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{lead.businessName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {lead.rating.toFixed(1)} · {lead.reviewCount} reviews
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={priorityVariant(lead.priority)}>{lead.priority}</Badge>
                    <Badge variant={statusVariant(lead.status)} className="capitalize">
                      {lead.status}
                    </Badge>
                    <span className="text-sm font-semibold tabular-nums">{lead.score}</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">{lead.address || "—"}</div>
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{lead.serviceToPitch}</span>
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="break-all">{lead.website || "—"}</div>
                  <div className="tabular-nums">{lead.phone || "—"}</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{lead.email ?? "No email on file"}</span>
                    <EmailConfBadge c={lead.emailConfidence} />
                    <Badge variant="outline" className="text-[10px] font-normal uppercase">
                      {lead.source ?? "—"}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <Select
                    value={lead.status}
                    onValueChange={(v) => void onStatusChange(lead, v as LeadStatus)}
                  >
                    <SelectTrigger className="h-8 w-full max-w-xs text-xs">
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
                <div className="pt-2">
                  <LeadRowActions
                    lead={lead}
                    onView={onView}
                    onSave={onSave}
                    saved={isSaved(lead.id)}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
