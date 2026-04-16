import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function ExampleLeadCard({
  name,
  score,
  priority,
  service,
  blurb,
}: {
  name: string;
  score: number;
  priority: "High" | "Medium" | "Low";
  service: string;
  blurb: string;
}) {
  const variant = priority === "High" ? "high" : priority === "Medium" ? "medium" : "low";
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold tracking-tight">{name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{service}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={variant}>{priority}</Badge>
            <span className="text-sm font-semibold tabular-nums">{score}</span>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
      </CardContent>
    </Card>
  );
}
