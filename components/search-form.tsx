"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import type { SearchInput } from "@/types/lead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const DEFAULT_SEARCH: SearchInput = {
  niche: "Dental practices",
  city: "Austin",
  state: "TX",
  count: 10,
};

type SearchFormProps = {
  defaultValues?: SearchInput;
  onSubmit: (values: SearchInput) => void;
  isLoading?: boolean;
};

export function SearchForm({
  defaultValues = DEFAULT_SEARCH,
  onSubmit,
  isLoading,
}: SearchFormProps) {
  const [niche, setNiche] = useState(defaultValues.niche);
  const [city, setCity] = useState(defaultValues.city);
  const [state, setState] = useState(defaultValues.state);
  const [count, setCount] = useState(String(defaultValues.count));
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!niche.trim()) next.niche = "Enter a niche (for example, dental practices).";
    if (!city.trim()) next.city = "Enter a city.";
    if (!state.trim()) next.state = "Enter a state.";
    const n = Number(count);
    if (!Number.isFinite(n) || n < 1 || n > 100) {
      next.count = "Choose between 1 and 100 leads.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    onSubmit({
      niche: niche.trim(),
      city: city.trim(),
      state: state.trim().toUpperCase(),
      count: Math.round(n),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="niche">Niche</Label>
          <Input
            id="niche"
            name="niche"
            placeholder="Dental practices, med spas…"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            aria-invalid={!!errors.niche}
          />
          {errors.niche ? (
            <p className="text-xs text-destructive">{errors.niche}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            placeholder="Austin"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-invalid={!!errors.city}
          />
          {errors.city ? (
            <p className="text-xs text-destructive">{errors.city}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            name="state"
            placeholder="TX"
            maxLength={2}
            value={state}
            onChange={(e) => setState(e.target.value.toUpperCase())}
            aria-invalid={!!errors.state}
          />
          {errors.state ? (
            <p className="text-xs text-destructive">{errors.state}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="count">Number of leads</Label>
          <Input
            id="count"
            name="count"
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(e.target.value)}
            aria-invalid={!!errors.count}
          />
          {errors.count ? (
            <p className="text-xs text-destructive">{errors.count}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          <Search className="h-4 w-4" />
          {isLoading ? "Generating…" : "Generate Leads"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Runs on the server and persists to Postgres. Set{" "}
          <code className="rounded bg-muted px-1">LEAD_PROVIDER</code> to{" "}
          <code className="rounded bg-muted px-1">mock</code>,{" "}
          <code className="rounded bg-muted px-1">google</code>, or{" "}
          <code className="rounded bg-muted px-1">apify</code> (keys required for live).
        </p>
      </div>
    </form>
  );
}
