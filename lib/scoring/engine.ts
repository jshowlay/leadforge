import type { LeadPriority } from "@/types/lead";
import type { LeadSignals, ScoringResult } from "@/types/signals";
import type { NormalizedLead } from "@/types/providers";
import type { WebsiteEnrichmentResult } from "@/types/enrichment";
import { hashString } from "@/lib/seeded-random";
import { buildScoreNarrative } from "@/lib/scoring/reasoning";
import { detectNicheKind, nicheContributorTuning, weakReviewThreshold } from "@/lib/scoring/niche-rules";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function priorityFromScore(score: number): LeadPriority {
  if (score >= 80) return "High";
  if (score >= 60) return "Medium";
  return "Low";
}

export function deriveSignals(
  n: NormalizedLead,
  enrichment: WebsiteEnrichmentResult | null
): LeadSignals {
  const nicheKind = detectNicheKind(n.niche);
  const hasWebsite = !!n.website && n.website.replace(/^https?:\/\//i, "").length > 3;
  const hasEmail = !!n.email;
  const rating = n.rating;
  const reviewCount = n.reviewCount;

  const reviewBar = weakReviewThreshold(nicheKind);
  const hasStrongReviews = reviewCount >= 130 && rating >= 4.35;
  const hasWeakReviewVolume = reviewCount < reviewBar;
  const hasWeakDigitalTrust = !hasEmail || !hasWebsite;

  const likelyNeedsSeo =
    hasWeakReviewVolume ||
    rating < 3.9 ||
    (reviewCount < 90 && rating < 4.2) ||
    (!!enrichment?.ok && !enrichment.hasSeoBasics);
  const likelyNeedsConversionHelp =
    rating >= 3.05 &&
    rating <= 4.15 &&
    reviewCount >= 12 &&
    (!enrichment?.ok || !enrichment.hasClearCta);
  const likelyNeedsReputationHelp =
    reviewCount < 55 || (rating < 3.45 && rating >= 2.75);
  const likelyNeedsSocialHelp =
    reviewCount > 85 && rating < 4.05 && reviewCount < 220;

  const enrichmentUnknown = !enrichment || !enrichment.ok;
  const hasBookingIntent = !!enrichment?.ok && enrichment.hasBookingIntent;
  const hasClearCta = !!enrichment?.ok && enrichment.hasClearCta;
  const hasContactPageHint = !!enrichment?.ok && enrichment.hasContactPageHint;
  const hasFormOnSite = !!enrichment?.ok && enrichment.hasForm;
  const hasSeoBasics = !!enrichment?.ok && enrichment.hasSeoBasics;

  return {
    hasWebsite,
    hasEmail,
    rating,
    reviewCount,
    hasStrongReviews,
    hasWeakReviewVolume,
    hasWeakDigitalTrust,
    likelyNeedsSeo,
    likelyNeedsConversionHelp,
    likelyNeedsReputationHelp,
    likelyNeedsSocialHelp,
    hasBookingIntent,
    hasClearCta,
    hasContactPageHint,
    hasFormOnSite,
    hasSeoBasics,
    enrichmentUnknown,
  };
}

const SERVICES = [
  "Local SEO",
  "Website redesign",
  "Google Ads",
  "Review generation",
  "Social media management",
  "Conversion optimization",
] as const;

function pickService(signals: LeadSignals, salt: string): string {
  type W = { service: (typeof SERVICES)[number]; weight: number };
  const picks: W[] = [];
  if (signals.likelyNeedsSeo || !signals.hasSeoBasics) picks.push({ service: "Local SEO", weight: 4 });
  if (signals.likelyNeedsReputationHelp) picks.push({ service: "Review generation", weight: 3 });
  if (signals.likelyNeedsConversionHelp || !signals.hasClearCta)
    picks.push({ service: "Conversion optimization", weight: 3 });
  if (signals.likelyNeedsSocialHelp)
    picks.push({ service: "Social media management", weight: 2 });
  if (signals.hasWeakDigitalTrust) picks.push({ service: "Website redesign", weight: 2 });
  if (signals.hasStrongReviews) picks.push({ service: "Google Ads", weight: 2 });
  if (signals.hasBookingIntent && !signals.hasFormOnSite)
    picks.push({ service: "Conversion optimization", weight: 2 });

  if (!picks.length) {
    const idx = hashString(salt) % SERVICES.length;
    return SERVICES[idx]!;
  }
  picks.sort((a, b) => b.weight - a.weight);
  const topWeight = picks[0]!.weight;
  const top = picks.filter((p) => p.weight === topWeight);
  const tie = hashString(`${salt}:svc`) % top.length;
  return top[tie]!.service;
}

function applyTuning(
  contributors: Record<string, number>,
  niche: string
): Record<string, number> {
  const kind = detectNicheKind(niche);
  const t = nicheContributorTuning(kind);
  const next: Record<string, number> = { ...contributors };
  const scale = (key: string, factor: number) => {
    if (next[key] != null) next[key] = Math.round(next[key]! * factor);
  };
  scale("weak_review_volume", t.reviewWeight);
  scale("strong_review_volume", t.reviewWeight);
  scale("moderate_review_volume", t.reviewWeight);
  scale("weak_digital_trust", t.trustWeight);
  scale("no_public_email", t.trustWeight);
  scale("thin_seo_packaging", t.brandingWeight);
  scale("cta_clarity_gap", t.brandingWeight);
  return next;
}

export function scoreLead(signals: LeadSignals, salt: string, niche: string): ScoringResult {
  const contributors: Record<string, number> = {};

  if (!signals.hasEmail) {
    contributors.no_public_email = 14;
  } else {
    contributors.has_public_email = -5;
  }

  if (signals.hasWeakReviewVolume) {
    contributors.weak_review_volume = 11;
  } else if (signals.reviewCount < 95) {
    contributors.moderate_review_volume = 5;
  } else {
    contributors.strong_review_volume = -3;
  }

  if (signals.hasWeakDigitalTrust) {
    contributors.weak_digital_trust = 7;
  }

  if (signals.rating >= 3.05 && signals.rating <= 4.05) {
    contributors.conversion_window = 6;
  }

  if (signals.rating < 3.15) {
    contributors.reputation_risk = 5;
  }

  if (signals.hasStrongReviews) {
    contributors.already_trusted = -4;
  }

  if (signals.enrichmentUnknown) {
    contributors.enrichment_unknown = 3;
  }

  if (!signals.hasSeoBasics && signals.hasWebsite) {
    contributors.thin_seo_packaging = 4;
  }

  if (!signals.hasClearCta && signals.hasWebsite) {
    contributors.cta_clarity_gap = 4;
  }

  if (signals.hasBookingIntent && !signals.hasFormOnSite) {
    contributors.booking_intent_without_form = 3;
  }

  if (signals.hasContactPageHint && !signals.hasEmail) {
    contributors.contact_page_without_email = 2;
  }

  const tuned = applyTuning(contributors, niche);
  const jitter = (hashString(salt) % 13) - 6;
  tuned.jitter = jitter;

  let score = 46;
  for (const v of Object.values(tuned)) {
    score += v;
  }

  score = clamp(Math.round(score), 35, 96);
  const priority = priorityFromScore(score);
  const serviceToPitch = pickService(signals, salt);

  const ranked = Object.entries(tuned).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const scoreReason = buildScoreNarrative(signals, score, ranked);

  return {
    score,
    priority,
    scoreReason,
    serviceToPitch,
    breakdown: { signals, contributors: tuned },
  };
}

export function scoreNormalizedLead(
  normalized: NormalizedLead,
  salt: string,
  enrichment: WebsiteEnrichmentResult | null
): ScoringResult {
  const signals = deriveSignals(normalized, enrichment);
  return scoreLead(signals, salt, normalized.niche);
}
