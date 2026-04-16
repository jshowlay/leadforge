import type { SearchInput } from "@/types/lead";

/** Raw row from an external lead vendor before normalization. */
export type RawLeadResult = {
  externalId?: string;
  /** Display name (required); some vendors use `name` instead */
  businessName: string;
  name?: string;
  website?: string | null;
  phone?: string | null;
  email?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  address?: string | null;
  category?: string | null;
  placeId?: string | null;
  /** Echo search context when the provider does not attach it per row */
  niche?: string;
  city?: string;
  state?: string;
};

export type NormalizedLead = {
  businessName: string;
  website: string;
  phone: string;
  email: string | null;
  rating: number;
  reviewCount: number;
  niche: string;
  city: string;
  state: string;
  address: string;
  category: string;
  placeId: string;
};

/** @deprecated Use `LeadProvider` from `@/lib/providers/leads/provider` */
export type LeadProviderName = "mock" | "real" | string;
