import type { Lead, OutreachBundle } from "@/types/lead";

export function buildCallOpener(lead: Pick<Lead, "businessName" | "city" | "niche" | "serviceToPitch">): string {
  return `Hi, this is [Your Name]—I was researching ${lead.niche} in ${lead.city} and ${lead.businessName} caught my attention. We help owners tighten ${lead.serviceToPitch.toLowerCase()}; is now an okay time for one quick question?`;
}

export function buildSmsOpener(
  lead: Pick<Lead, "businessName" | "city" | "niche" | "serviceToPitch">
): string {
  const short = lead.businessName.split(/\s+/)[0] || "Hi";
  return `${short} — quick question about ${lead.serviceToPitch.toLowerCase()} for ${lead.city} ${lead.niche}. Open to a 1-line summary?`;
}

export function buildOutreachEmail(lead: Lead): string {
  const hook = (lead.scoreReason.split(".")[0] ?? lead.scoreReason).trim();
  return `Subject: A small ${lead.city} win for ${lead.businessName}

Hi team,

I've been mapping ${lead.niche} in ${lead.city}, ${lead.state} and ${lead.businessName} is on the short list of operators doing real volume.

One pattern stood out: ${hook}.

If you're open to a focused pass on ${lead.serviceToPitch.toLowerCase()}, I can share what we'd test in the first 14 days—no fluff, just a simple plan you can execute with or without us.

Open to a brief call Thursday or Friday?

— [Your Name]`;
}

export function toOutreachBundle(lead: Lead): OutreachBundle {
  return {
    email: lead.outreachEmail,
    followUp: lead.followUpEmail,
    call: lead.callOpener,
    sms: lead.smsOpener,
  };
}
