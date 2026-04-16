import type { LeadSignals } from "@/types/signals";

/**
 * Plain-English narrative from signals + headline score.
 * Avoids invented “research” claims; stays grounded in observable proxies.
 */
export function buildScoreNarrative(
  signals: LeadSignals,
  score: number,
  rankedContributors: [string, number][]
): string {
  const parts: string[] = [];

  if (signals.enrichmentUnknown) {
    parts.push(
      "We could not fully read the live site in one pass—treat digital signals as directional, not exhaustive, and validate on a quick human click-through."
    );
  } else if (!signals.hasWebsite) {
    parts.push(
      "No strong website signal on the listing—often means trust and conversion are happening elsewhere, which can be an opening if you help them consolidate the story."
    );
  } else if (!signals.hasSeoBasics) {
    parts.push(
      "Basic on-site packaging (title/meta clarity) looks thin—buyers may be deciding before they ever talk to you, which is a classic wedge for SEO + positioning work."
    );
  }

  if (!signals.hasEmail) {
    parts.push(
      "No obvious public email—often a sign inbound is handled manually, which can make direct outreach easier to land if you are respectful and specific."
    );
  } else {
    parts.push(
      "Public contact exists, but many local operators still leave conversion and follow-up on the table once interest shows up."
    );
  }

  if (signals.hasWeakReviewVolume) {
    parts.push(
      "Review volume is light for this vertical—usually room to build trust assets and win more high-intent comparisons."
    );
  } else if (signals.hasStrongReviews) {
    parts.push(
      "Reviews look strong; differentiation will likely come from sharper offers, clearer booking paths, and paid/organic packaging—not brute-force ratings."
    );
  } else {
    parts.push(
      "Review footprint is credible but not dominant—there is headroom to compound proof and tighten positioning."
    );
  }

  if (signals.hasBookingIntent && !signals.hasFormOnSite) {
    parts.push(
      "There are hints people want to book, but the path may not be frictionless—great fit for practical conversion cleanup without overpromising."
    );
  }

  if (!signals.hasClearCta) {
    parts.push(
      "Calls-to-action look soft from what we can observe—buyers may stall at the moment of intent; a crisp next step often lifts replies."
    );
  }

  if (signals.likelyNeedsConversionHelp) {
    parts.push(
      "Signals suggest buyers are comparing alternatives—conversion hygiene and clearer next steps tend to move the needle quickly."
    );
  }

  if (signals.likelyNeedsReputationHelp) {
    parts.push(
      "Reputation and trust signals look uneven—good fit for systematic review generation and credibility packaging if you keep it ethical."
    );
  }

  const top = rankedContributors[0]?.[0];
  if (top === "no_public_email") {
    parts.push("Opportunity driver: thin direct contact paths.");
  } else if (top === "weak_review_volume") {
    parts.push("Opportunity driver: review momentum still up for grabs.");
  } else if (top === "conversion_window") {
    parts.push("Opportunity driver: mixed digital trust signals.");
  } else if (top === "thin_seo_packaging") {
    parts.push("Opportunity driver: discoverability and clarity on the site.");
  } else if (top === "cta_clarity_gap") {
    parts.push("Opportunity driver: unclear next step for motivated visitors.");
  }

  if (score >= 80) {
    parts.push("Overall: multiple upgrade levers line up—good candidate for a tight, prioritized first sprint.");
  } else if (score >= 60) {
    parts.push("Overall: balanced opportunity—pick one channel to prove value before expanding scope.");
  } else {
    parts.push("Overall: softer headline score—still workable if your offer maps to a specific operational pain.");
  }

  return parts.slice(0, 4).join(" ");
}
