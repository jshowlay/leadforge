import { createHash } from "crypto";

import type { SearchInput } from "@/types/lead";
import type { SearchResponse } from "@/types/api";

type CacheEntry = { expires: number; payload: SearchResponse };

const store = new Map<string, CacheEntry>();
const lastFingerprintAt = new Map<string, number>();

const DEFAULT_TTL_MS = 5 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 12 * 1000;

function fingerprint(input: SearchInput, source: string): string {
  const raw = JSON.stringify({
    niche: input.niche.trim().toLowerCase(),
    city: input.city.trim().toLowerCase(),
    state: input.state.trim().toUpperCase(),
    count: input.count,
    source,
  });
  return createHash("sha256").update(raw).digest("hex");
}

export function getCachedSearchResponse(
  input: SearchInput,
  source: string
): SearchResponse | null {
  const key = fingerprint(input, source);
  const hit = store.get(key);
  if (!hit || hit.expires < Date.now()) {
    if (hit) store.delete(key);
    return null;
  }
  return hit.payload;
}

export function setCachedSearchResponse(
  input: SearchInput,
  source: string,
  payload: SearchResponse,
  ttlMs = DEFAULT_TTL_MS
): void {
  const key = fingerprint(input, source);
  store.set(key, { expires: Date.now() + ttlMs, payload });
}

/** Returns true if the same fingerprint was used very recently (rate protection). */
export function shouldThrottleDuplicateSearch(input: SearchInput, source: string): boolean {
  const key = fingerprint(input, source);
  const now = Date.now();
  const last = lastFingerprintAt.get(key) ?? 0;
  if (now - last < DUPLICATE_WINDOW_MS) return true;
  lastFingerprintAt.set(key, now);
  return false;
}
