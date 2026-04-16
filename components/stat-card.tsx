"use client";

import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useCountUp } from "@/hooks/use-count-up";

type StatCardProps = {
  label: string;
  value: number;
  hint?: string;
  icon: LucideIcon;
  animate?: boolean;
  decimals?: number;
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  animate = true,
  decimals = 0,
}: StatCardProps) {
  const shown = useCountUp(value, 650, decimals);
  const display = animate ? shown : value;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">
              {decimals > 0 ? display.toFixed(decimals) : display}
            </p>
            {hint ? (
              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            ) : null}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border bg-muted/40">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
