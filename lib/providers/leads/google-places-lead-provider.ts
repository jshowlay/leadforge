import type { SearchInput } from "@/types/lead";
import type { RawLeadResult } from "@/types/providers";
import type { LeadProvider } from "@/lib/providers/leads/provider";

type TextSearchResponse = {
  results?: {
    place_id?: string;
    name?: string;
    formatted_address?: string;
    rating?: number;
    user_ratings_total?: number;
    types?: string[];
  }[];
  status?: string;
  error_message?: string;
};

type DetailsResponse = {
  result?: {
    name?: string;
    formatted_address?: string;
    formatted_phone_number?: string;
    website?: string;
    rating?: number;
    user_ratings_total?: number;
    types?: string[];
  };
  status?: string;
  error_message?: string;
};

export class GooglePlacesLeadProvider implements LeadProvider {
  readonly name = "google";

  async searchLeads(input: SearchInput): Promise<RawLeadResult[]> {
    const key = process.env.GOOGLE_API_KEY;
    if (!key) return [];

    const q = `${input.niche} in ${input.city}, ${input.state}`;
    const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
    url.searchParams.set("query", q);
    url.searchParams.set("key", key);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`Google Text Search HTTP ${res.status}`);
    const data = (await res.json()) as TextSearchResponse;
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      throw new Error(data.error_message || `Google Text Search ${data.status}`);
    }

    const rows = (data.results ?? []).slice(0, Math.min(input.count, 20));
    const out: RawLeadResult[] = [];

    for (const r of rows) {
      const placeId = r.place_id;
      if (!placeId) continue;

      const detUrl = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      detUrl.searchParams.set("place_id", placeId);
      detUrl.searchParams.set(
        "fields",
        "name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,types"
      );
      detUrl.searchParams.set("key", key);

      const dRes = await fetch(detUrl.toString());
      if (!dRes.ok) continue;
      const dJson = (await dRes.json()) as DetailsResponse;
      if (dJson.status !== "OK" || !dJson.result) continue;
      const det = dJson.result;
      const category = det.types?.[0]?.replace(/_/g, " ") ?? r.types?.[0]?.replace(/_/g, " ");

      out.push({
        externalId: placeId,
        businessName: det.name ?? r.name ?? "Unknown business",
        address: det.formatted_address ?? r.formatted_address ?? null,
        website: det.website ?? null,
        phone: det.formatted_phone_number ?? null,
        rating: det.rating ?? r.rating ?? null,
        reviewCount: det.user_ratings_total ?? r.user_ratings_total ?? null,
        category: category ?? null,
        placeId,
        niche: input.niche,
        city: input.city,
        state: input.state,
      });

      await new Promise((r2) => setTimeout(r2, 120));
    }

    return out.slice(0, input.count);
  }
}
