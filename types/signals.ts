/** Derived signals used by the scoring engine (V2 + Phase 3 enrichment). */
export type LeadSignals = {
  hasWebsite: boolean;
  hasEmail: boolean;
  rating: number;
  reviewCount: number;
  hasStrongReviews: boolean;
  hasWeakReviewVolume: boolean;
  hasWeakDigitalTrust: boolean;
  likelyNeedsSeo: boolean;
  likelyNeedsConversionHelp: boolean;
  likelyNeedsReputationHelp: boolean;
  likelyNeedsSocialHelp: boolean;
  hasBookingIntent: boolean;
  hasClearCta: boolean;
  hasContactPageHint: boolean;
  hasFormOnSite: boolean;
  hasSeoBasics: boolean;
  /** Site could not be fetched or parsed */
  enrichmentUnknown: boolean;
};

/** Persisted on `leads.signal_breakdown` for inspection and future ML. */
export type LeadSignalBreakdown = {
  signals: LeadSignals;
  contributors: Record<string, number>;
};

export type ScoringResult = {
  score: number;
  priority: "High" | "Medium" | "Low";
  scoreReason: string;
  serviceToPitch: string;
  breakdown: LeadSignalBreakdown;
};
