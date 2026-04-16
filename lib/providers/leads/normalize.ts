import type { NormalizedLead, RawLeadResult } from "@/types/providers";
import type { SearchInput } from "@/types/lead";
import { cleanWebsiteUrl, normalizePhoneNumber } from "@/lib/providers/leads/normalize-real";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function normalizeRawLead(raw: RawLeadResult, search: SearchInput): NormalizedLead {
  const niche = (raw.niche ?? search.niche).trim();
  const city = (raw.city ?? search.city).trim();
  const state = (raw.state ?? search.state).trim().toUpperCase();
  const businessName = (raw.businessName || raw.name || "Unknown business").trim();

  const rating =
    raw.rating != null && Number.isFinite(raw.rating)
      ? clamp(raw.rating, 1.0, 5.0)
      : clamp(3.5, 2.8, 5.0);
  const reviewCount =
    raw.reviewCount != null && Number.isFinite(raw.reviewCount)
      ? Math.max(0, Math.round(raw.reviewCount))
      : clamp(Math.round(12), 0, 500_000);

  const website = cleanWebsiteUrl((raw.website ?? "").trim());
  const phone = normalizePhoneNumber(raw.phone ?? "");
  const email = raw.email?.trim() || null;
  const address = (raw.address ?? "").trim();
  const category = (raw.category ?? "").trim();
  const placeId = (raw.placeId ?? "").trim();

  return {
    businessName,
    website: website || "",
    phone: phone || "",
    email: email || null,
    rating: Math.round(rating * 10) / 10,
    reviewCount,
    niche,
    city,
    state,
    address,
    category,
    placeId,
  };
}
