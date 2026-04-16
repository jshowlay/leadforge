import { getOutreachTone } from "@/lib/config/env";
import { getOutreachProvider } from "@/lib/providers/outreach/factory";
import { MockOutreachProvider } from "@/lib/providers/outreach/mock-outreach-provider";
import {
  createOutreachGeneration,
  getLeadById,
  updateLeadOutreach,
} from "@/lib/db/leads";
import { buildWeaknessBullets } from "@/lib/providers/outreach/prompt-builder";

export async function regenerateOutreachForLead(leadId: string) {
  const lead = await getLeadById(leadId);
  if (!lead) {
    throw new Error("Lead not found");
  }

  const provider = getOutreachProvider();
  const tone = getOutreachTone();
  const weaknesses =
    lead.signalBreakdown?.signals != null
      ? buildWeaknessBullets(lead.signalBreakdown.signals)
      : [];

  const outreachInput = {
    businessName: lead.businessName,
    niche: lead.niche,
    city: lead.city,
    state: lead.state,
    scoreReason: lead.scoreReason,
    serviceToPitch: lead.serviceToPitch,
    rating: lead.rating,
    reviewCount: lead.reviewCount,
    email: lead.email,
    tone,
    weaknesses,
    category: lead.category || undefined,
    hasBookingIntent: lead.enrichmentData?.ok ? lead.enrichmentData.hasBookingIntent : undefined,
    hasSeoBasics: lead.enrichmentData?.ok ? lead.enrichmentData.hasSeoBasics : undefined,
  };

  let draft;
  let model = provider.name === "openai" ? (process.env.OPENAI_MODEL ?? "gpt-4o-mini") : null;
  try {
    draft = await provider.generate(outreachInput);
  } catch (e) {
    console.error("regenerateOutreach provider.generate", e);
    draft = await new MockOutreachProvider().generate(outreachInput);
    model = null;
  }

  await updateLeadOutreach(leadId, {
    outreachEmail: draft.email,
    followUpEmail: draft.followUp,
    callOpener: draft.call,
    smsOpener: draft.sms,
  });

  await createOutreachGeneration({
    leadId,
    channel: "email",
    content: draft.email,
    model,
  });
  await createOutreachGeneration({
    leadId,
    channel: "follow_up",
    content: draft.followUp,
    model,
  });
  await createOutreachGeneration({
    leadId,
    channel: "call",
    content: draft.call,
    model,
  });
  await createOutreachGeneration({
    leadId,
    channel: "sms",
    content: draft.sms,
    model,
  });

  const updated = await getLeadById(leadId);
  if (!updated) throw new Error("Lead missing after update");
  return updated;
}
