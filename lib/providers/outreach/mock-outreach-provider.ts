import type { OutreachProvider } from "@/lib/providers/outreach/provider";
import type { OutreachDraft, OutreachInput } from "@/lib/providers/outreach/types";

export class MockOutreachProvider implements OutreachProvider {
  readonly name = "mock";

  async generate(input: OutreachInput): Promise<OutreachDraft> {
    const hook = input.scoreReason.split(".")[0]?.trim() ?? input.scoreReason;
    const w = input.weaknesses[0] ?? "a few digital trust signals look uneven";

    const email = `Subject: A practical ${input.city} idea for ${input.businessName}

Hi team,

I've been reviewing ${input.niche} operators in ${input.city}, ${input.state} and ${input.businessName} is on a short list worth a thoughtful note.

One pattern worth naming: ${hook}.

If you are open to a focused pass on ${input.serviceToPitch.toLowerCase()}, I can outline a simple 14-day test plan you can run with or without outside help—no pressure, just clarity.

Context I'm weighing (directional): ${w}.

Would a brief call this week be reasonable?

— [Your Name]`;

    const followUp = `Subject: Quick bump — ${input.businessName}

Hi again,

Circling back once. If ${input.serviceToPitch.toLowerCase()} is on your radar this quarter, happy to share a one-page checklist tailored to ${input.city} ${input.niche} operators—still no pitch deck, just clarity.

— [Your Name]`;

    const call = `Hi, this is [Your Name]—I was looking at ${input.niche} in ${input.city} and ${input.businessName} stood out. We help owners tighten ${input.serviceToPitch.toLowerCase()}; is now a bad time for one quick question?`;

    const short = input.businessName.split(/\s+/)[0] || "Hi";
    const sms = `${short} — quick question about ${input.serviceToPitch.toLowerCase()} for your ${input.city} ${input.niche}. Mind if I text a one-line summary?`;

    return { email, followUp, call, sms };
  }
}
