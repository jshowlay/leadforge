/**
 * Placeholder for Hunter.io, Snov.io, Apollo, etc.
 * Wire HTTP clients here when API keys are available.
 */
export type ThirdPartyEmailLookup = {
  email: string | null;
  confidence: "low" | "medium" | "high" | null;
};

export async function lookupEmailViaHunterPlaceholder(): Promise<ThirdPartyEmailLookup> {
  return { email: null, confidence: null };
}
