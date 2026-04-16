"use client";

import { History } from "lucide-react";

import type { RecentSearchItem } from "@/types/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function formatWhen(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function SearchHistoryCard({
  items,
  loading,
  onSelect,
}: {
  items: RecentSearchItem[];
  loading?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <History className="h-4 w-4" />
          Recent searches
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : !items.length ? (
          <p className="text-sm text-muted-foreground">
            No searches yet. Run your first search to build history here.
          </p>
        ) : (
          items.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelect(h.id)}
              className="flex w-full flex-col rounded-xl border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted/40"
            >
              <span className="font-medium">
                {h.niche} · {h.city}, {h.state}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{h.requestedCount} leads</span>
                <span>·</span>
                <span>{formatWhen(h.createdAt)}</span>
                <Badge variant="outline" className="text-[10px] font-normal uppercase">
                  {h.source}
                </Badge>
              </span>
            </button>
          ))
        )}
      </CardContent>
    </Card>
  );
}
