import type { OutreachTone } from "@/types/enrichment";

export type LeadProviderEnv = "mock" | "google" | "apify" | "real";

export function getLeadProviderEnv(): LeadProviderEnv {
  const raw = process.env.LEAD_PROVIDER?.toLowerCase().trim();
  if (raw === "google") return "google";
  if (raw === "apify") return "apify";
  if (raw === "real") return "real";
  return "mock";
}

export type OutreachProviderEnv = "mock" | "openai";

export function getOutreachProviderEnv(): OutreachProviderEnv {
  const raw = process.env.OUTREACH_PROVIDER?.toLowerCase().trim();
  if (raw === "openai" && process.env.OPENAI_API_KEY) return "openai";
  return "mock";
}

export function getOutreachTone(): OutreachTone {
  const raw = process.env.OUTREACH_TONE?.toLowerCase().trim();
  if (raw === "friendly" || raw === "direct" || raw === "professional") return raw;
  return "professional";
}
