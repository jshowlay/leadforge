import type { RawLeadResult } from "@/types/providers";
import { formatUsPhone } from "@/lib/format-phone";

/** Strip common tracking params while preserving the origin path. */
export function cleanWebsiteUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const u = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const drop = new Set([
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
      "msclkid",
      "_ga",
      "mc_cid",
      "mc_eid",
    ]);
    for (const k of Array.from(u.searchParams.keys())) {
      if (drop.has(k.toLowerCase())) u.searchParams.delete(k);
    }
    u.hash = "";
    return u.toString();
  } catch {
    return trimmed.replace(/\?.*$/, "");
  }
}

export function normalizePhoneNumber(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits.length) return "";
  let d = digits;
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length >= 10) return formatUsPhone(d.slice(0, 10));
  return raw.trim();
}

function leadDedupeKey(name: string, city: string): string {
  return `${name.trim().toLowerCase()}|${city.trim().toLowerCase()}`;
}

/** Deduplicate raw rows by business name + city (best-effort before normalize). */
export function dedupeRawLeadsByNameAndCity(rows: RawLeadResult[]): RawLeadResult[] {
  const seen = new Set<string>();
  const out: RawLeadResult[] = [];
  for (const r of rows) {
    const city = (r.city ?? "").trim();
    const key = leadDedupeKey(r.businessName, city || r.businessName);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}
