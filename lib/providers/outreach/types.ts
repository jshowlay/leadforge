import type { OutreachTone } from "@/types/enrichment";

export type OutreachInput = {
  businessName: string;
  niche: string;
  city: string;
  state: string;
  scoreReason: string;
  serviceToPitch: string;
  rating: number;
  reviewCount: number;
  email: string | null;
  tone: OutreachTone;
  /** Short, factual bullets derived from signals (no invented audits). */
  weaknesses: string[];
  category?: string;
  hasBookingIntent?: boolean;
  hasSeoBasics?: boolean;
};

export type OutreachDraft = {
  email: string;
  followUp: string;
  call: string;
  sms: string;
};
