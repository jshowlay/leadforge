import type { SearchInput } from "@/types/lead";
import type { RawLeadResult } from "@/types/providers";
import type { LeadProvider } from "@/lib/providers/leads/provider";

function asRecord(v: unknown): Record<string, unknown> | null {
  if (typeof v === "object" && v !== null) return v as Record<string, unknown>;
  return null;
}

function firstString(...vals: unknown[]): string | null {
  for (const v of vals) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

function firstNumber(...vals: unknown[]): number | null {
  for (const v of vals) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() && !Number.isNaN(Number(v))) return Number(v);
  }
  return null;
}

function mapDatasetItem(row: unknown, input: SearchInput): RawLeadResult | null {
  const o = asRecord(row);
  if (!o) return null;

  const businessName =
    firstString(o.title, o.name, o.businessName, o.business_name) ?? "Unknown business";
  const website = firstString(o.website, o.url, o.domain);
  const phone = firstString(o.phone, o.phoneNumber, o.phoneUnformatted, o.formatted_phone_number);
  const address = firstString(
    o.address,
    o.formattedAddress,
    o.fullAddress,
    o.snippet,
    o.street
  );
  const rating = firstNumber(o.totalScore, o.rating, o.stars);
  const reviewCount = firstNumber(o.reviewsCount, o.reviews, o.userRatingsTotal, o.reviewCount);
  const category = firstString(o.categoryName, o.category, o.type);
  const placeId = firstString(o.placeId, o.place_id, o.googlePlaceId);

  return {
    externalId: placeId ?? undefined,
    businessName,
    address,
    website,
    phone,
    rating,
    reviewCount,
    category,
    placeId,
    niche: input.niche,
    city: input.city,
    state: input.state,
  };
}

export class ApifyLeadProvider implements LeadProvider {
  readonly name = "apify";

  async searchLeads(input: SearchInput): Promise<RawLeadResult[]> {
    const token = process.env.APIFY_API_TOKEN;
    if (!token) return [];

    const actorId = process.env.APIFY_ACTOR_ID ?? "compass~google-maps-scraper";
    const encoded = encodeURIComponent(actorId);

    let runInput: Record<string, unknown>;
    if (process.env.APIFY_RUN_INPUT_JSON) {
      try {
        runInput = JSON.parse(process.env.APIFY_RUN_INPUT_JSON) as Record<string, unknown>;
      } catch {
        runInput = defaultRunInput(input);
      }
    } else {
      runInput = defaultRunInput(input);
    }

    const url = `https://api.apify.com/v2/acts/${encoded}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(runInput),
    });

    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Apify error ${res.status}: ${t.slice(0, 400)}`);
    }

    const data = (await res.json()) as unknown;
    const items = Array.isArray(data) ? data : [];
    const mapped = items
      .map((row) => mapDatasetItem(row, input))
      .filter((x): x is RawLeadResult => !!x);
    return mapped.slice(0, input.count);
  }
}

function defaultRunInput(input: SearchInput): Record<string, unknown> {
  return {
    searchStringsArray: [`${input.niche} in ${input.city} ${input.state}`],
    maxCrawledPlacesPerSearch: Math.min(Math.max(input.count, 5), 50),
    language: "en",
    includeWebResults: false,
  };
}
