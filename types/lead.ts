import type {
  EmailConfidence,
  LeadStatus,
  OutreachTone,
  WebsiteEnrichmentResult,
} from "@/types/enrichment";
import type { LeadSignalBreakdown } from "@/types/signals";

export type LeadPriority = "High" | "Medium" | "Low";

export type { OutreachTone };

export interface SearchInput {
  niche: string;
  city: string;
  state: string;
  count: number;
}

export interface Lead {
  id: string;
  businessName: string;
  website: string;
  phone: string;
  email: string | null;
  rating: number;
  reviewCount: number;
  score: number;
  priority: LeadPriority;
  scoreReason: string;
  serviceToPitch: string;
  outreachEmail: string;
  followUpEmail: string;
  callOpener: string;
  smsOpener: string;
  city: string;
  state: string;
  niche: string;
  address: string;
  category: string;
  placeId: string;
  emailConfidence: EmailConfidence | null;
  status: LeadStatus;
  enrichmentData: WebsiteEnrichmentResult | null;
  /** Present when loaded from API / DB */
  searchId?: string;
  source?: string;
  signalBreakdown?: LeadSignalBreakdown;
  saved?: boolean;
}

export interface OutreachBundle {
  email: string;
  followUp: string;
  call: string;
  sms: string;
}
