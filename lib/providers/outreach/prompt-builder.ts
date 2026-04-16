import type { OutreachInput } from "@/lib/providers/outreach/types";
import type { LeadSignals } from "@/types/signals";

export function buildWeaknessBullets(signals: LeadSignals): string[] {
  const out: string[] = [];
  if (signals.enrichmentUnknown) {
    out.push("Live site could not be fully parsed—validate key claims manually before sending.");
  }
  if (!signals.hasWebsite) {
    out.push("No strong website surfaced in the listing data.");
  }
  if (!signals.hasEmail) {
    out.push("No public email detected from the quick scan.");
  }
  if (signals.hasWeakReviewVolume) {
    out.push("Review volume looks light relative to similar local operators.");
  }
  if (!signals.hasSeoBasics && signals.hasWebsite) {
    out.push("Basic on-site SEO packaging (title/meta) looks thin or missing.");
  }
  if (!signals.hasClearCta && signals.hasWebsite) {
    out.push("Calls-to-action look soft from the HTML snapshot.");
  }
  if (signals.hasBookingIntent && !signals.hasFormOnSite) {
    out.push("Booking language exists but a clear form/booking path was not obvious.");
  }
  return out.slice(0, 6);
}

export function buildOutreachSystemPrompt(tone: OutreachInput["tone"]): string {
  const toneLine =
    tone === "friendly"
      ? "Tone: warm, conversational, still professional."
      : tone === "direct"
        ? "Tone: concise and candid; fewer pleasantries, still respectful."
        : "Tone: professional, calm, consultative.";

  return [
    "You write concise B2B outreach for agencies selling to local businesses.",
    toneLine,
    "Rules:",
    "- Do not invent research, metrics, site audits, or claims you cannot verify from the provided fields.",
    "- Do not promise guaranteed results.",
    "- Do not fabricate personal facts about the owner.",
    "- Keep copy helpful, specific to niche + geography, and respectful.",
    "- Avoid spam clichés and aggressive hype.",
    "- Reference weaknesses only as hypotheses or questions, not as accusations.",
    "Return ONLY valid JSON with keys: email, followUp, call, sms (all strings).",
    "email should include a Subject line as the first line, then a blank line, then the body.",
    "followUp should include a Subject line as the first line, then a blank line, then a short bump 3-5 business days later.",
  ].join(" ");
}

export function buildOutreachUserPayload(input: OutreachInput): string {
  return JSON.stringify({
    task: "generate_outreach_pack",
    businessName: input.businessName,
    niche: input.niche,
    city: input.city,
    state: input.state,
    scoreReason: input.scoreReason,
    serviceToPitch: input.serviceToPitch,
    rating: input.rating,
    reviewCount: input.reviewCount,
    hasEmailOnFile: !!input.email,
    tone: input.tone,
    weaknesses: input.weaknesses,
    category: input.category ?? null,
    hasBookingIntent: !!input.hasBookingIntent,
    hasSeoBasics: !!input.hasSeoBasics,
  });
}
