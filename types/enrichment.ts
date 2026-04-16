export type WebsiteEnrichmentResult = {
  ok: boolean;
  title: string | null;
  metaDescription: string | null;
  hasBookingIntent: boolean;
  hasClearCta: boolean;
  hasContactPageHint: boolean;
  hasForm: boolean;
  hasSeoBasics: boolean;
  /** When fetch/parse failed */
  error?: string;
};

export type EmailConfidence = "low" | "medium" | "high";

export type EmailFinderResult = {
  email: string | null;
  confidence: EmailConfidence | null;
};

export type LeadStatus = "new" | "contacted" | "replied" | "closed";

export type OutreachTone = "professional" | "friendly" | "direct";
