import { z } from "zod";

import type { SearchInput } from "@/types/lead";

export const searchBodyBase = z.object({
  niche: z.string().trim().min(1, "Niche is required").max(200),
  city: z.string().trim().min(1, "City is required").max(120),
  state: z
    .string()
    .trim()
    .min(2, "Use a 2-letter state code")
    .max(2)
    .transform((s) => s.toUpperCase()),
  requestedCount: z.coerce
    .number()
    .int()
    .min(1, "Request at least 1 lead")
    .max(100, "You can request at most 100 leads per run"),
});

/** Accepts `requestedCount` or legacy `count` from older clients. */
export const searchBodySchema = z.preprocess((raw) => {
  if (raw && typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    if (o.requestedCount === undefined && o.count !== undefined) {
      return { ...o, requestedCount: o.count };
    }
  }
  return raw;
}, searchBodyBase);

export type SearchBody = z.infer<typeof searchBodyBase>;

export function bodyToSearchInput(body: SearchBody): SearchInput {
  return {
    niche: body.niche,
    city: body.city,
    state: body.state,
    count: body.requestedCount,
  };
}

const sortEnum = z.enum(["score", "rating", "reviews"]).optional();
const priorityEnum = z.enum(["High", "Medium", "Low"]).optional();
const statusEnum = z.enum(["new", "contacted", "replied", "closed"]).optional();

export const searchQuerySchema = z.object({
  sort: sortEnum,
  priority: priorityEnum,
  status: statusEnum,
  page: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : v),
    z.coerce.number().int().min(1).default(1)
  ),
  limit: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : v),
    z.coerce.number().int().min(1).max(100).default(25)
  ),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;
