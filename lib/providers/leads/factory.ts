import { getLeadProviderEnv } from "@/lib/config/env";
import type { LeadProvider } from "@/lib/providers/leads/provider";
import { MockLeadProvider } from "@/lib/providers/leads/mock-lead-provider";
import { GooglePlacesLeadProvider } from "@/lib/providers/leads/google-places-lead-provider";
import { ApifyLeadProvider } from "@/lib/providers/leads/apify-lead-provider";

export type ResolvedLeadSource = "mock" | "google" | "apify";

export function getResolvedLeadProvider(): {
  provider: LeadProvider;
  dataSource: ResolvedLeadSource;
} {
  const env = getLeadProviderEnv();
  if ((env === "google" || env === "real") && process.env.GOOGLE_API_KEY) {
    return { provider: new GooglePlacesLeadProvider(), dataSource: "google" };
  }
  if (env === "apify" && process.env.APIFY_API_TOKEN) {
    return { provider: new ApifyLeadProvider(), dataSource: "apify" };
  }
  return { provider: new MockLeadProvider(), dataSource: "mock" };
}

/** @deprecated Prefer `getResolvedLeadProvider` for Phase 3 routing. */
export function getLeadProvider(): LeadProvider {
  return getResolvedLeadProvider().provider;
}
