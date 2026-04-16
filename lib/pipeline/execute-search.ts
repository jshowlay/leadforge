import { randomUUID } from "crypto";

import { withTransaction } from "@/lib/db/client";
import { createSearch } from "@/lib/db/searches";
import {
  createLeadsBulk,
  mapLeadRow,
  type LeadInsert,
} from "@/lib/db/leads";
import { getOutreachTone } from "@/lib/config/env";
import { getResolvedLeadProvider } from "@/lib/providers/leads/factory";
import { getOutreachProvider } from "@/lib/providers/outreach/factory";
import { MockOutreachProvider } from "@/lib/providers/outreach/mock-outreach-provider";
import { normalizeRawLead } from "@/lib/providers/leads/normalize";
import { dedupeRawLeadsByNameAndCity } from "@/lib/providers/leads/normalize-real";
import { scoreNormalizedLead } from "@/lib/scoring/engine";
import { analyzeWebsite } from "@/lib/enrichment/website-analyzer";
import { findPublicEmail } from "@/lib/enrichment/email-finder";
import { buildWeaknessBullets } from "@/lib/providers/outreach/prompt-builder";
import type { SearchResponse } from "@/types/api";
import type { SearchInput } from "@/types/lead";
import type { WebsiteEnrichmentResult } from "@/types/enrichment";
import type { LeadProvider } from "@/lib/providers/leads/provider";
import type { ResolvedLeadSource } from "@/lib/providers/leads/factory";

export async function executeLeadSearch(
  input: SearchInput,
  resolved?: { provider: LeadProvider; dataSource: ResolvedLeadSource }
): Promise<SearchResponse> {
  const { provider: leadProvider, dataSource } = resolved ?? getResolvedLeadProvider();
  const outreachProvider = getOutreachProvider();
  const tone = getOutreachTone();

  let rawRows = await leadProvider.searchLeads(input);
  rawRows = dedupeRawLeadsByNameAndCity(rawRows);

  return withTransaction(async (client) => {
    const search = await createSearch(
      {
        niche: input.niche,
        city: input.city,
        state: input.state,
        requestedCount: input.count,
        source: dataSource,
      },
      client
    );

    const inserts: LeadInsert[] = [];

    for (const raw of rawRows) {
      const normalized = normalizeRawLead(raw, input);
      const id = randomUUID();

      let enrichment: WebsiteEnrichmentResult | null = null;
      if (normalized.website) {
        enrichment = await analyzeWebsite(normalized.website);
      } else {
        enrichment = {
          ok: false,
          title: null,
          metaDescription: null,
          hasBookingIntent: false,
          hasClearCta: false,
          hasContactPageHint: false,
          hasForm: false,
          hasSeoBasics: false,
          error: "no_website",
        };
      }

      const emailGuess = await findPublicEmail({
        website: normalized.website,
        existingEmail: normalized.email,
      });
      const email = emailGuess.email ?? normalized.email;
      const emailConfidence = emailGuess.confidence ?? (normalized.email ? "high" : null);

      const normalizedForScore = { ...normalized, email };

      const scored = scoreNormalizedLead(normalizedForScore, id, enrichment);
      const weaknesses = buildWeaknessBullets(scored.breakdown.signals);

      const outreachInput = {
        businessName: normalized.businessName,
        niche: normalized.niche,
        city: normalized.city,
        state: normalized.state,
        scoreReason: scored.scoreReason,
        serviceToPitch: scored.serviceToPitch,
        rating: normalized.rating,
        reviewCount: normalized.reviewCount,
        email,
        tone,
        weaknesses,
        category: normalized.category || undefined,
        hasBookingIntent: enrichment?.ok ? enrichment.hasBookingIntent : undefined,
        hasSeoBasics: enrichment?.ok ? enrichment.hasSeoBasics : undefined,
      };

      let outreach;
      try {
        outreach = await outreachProvider.generate(outreachInput);
      } catch (e) {
        console.error("outreach.generate", e);
        outreach = await new MockOutreachProvider().generate(outreachInput);
      }

      inserts.push({
        id,
        searchId: search.id,
        businessName: normalized.businessName,
        website: normalized.website || null,
        phone: normalized.phone || null,
        email,
        rating: normalized.rating,
        reviewCount: normalized.reviewCount,
        score: scored.score,
        priority: scored.priority,
        scoreReason: scored.scoreReason,
        serviceToPitch: scored.serviceToPitch,
        outreachEmail: outreach.email,
        followUpEmail: outreach.followUp,
        callOpener: outreach.call,
        smsOpener: outreach.sms,
        niche: normalized.niche,
        city: normalized.city,
        state: normalized.state,
        source: dataSource,
        signalBreakdown: scored.breakdown,
        address: normalized.address || null,
        category: normalized.category || null,
        placeId: normalized.placeId || null,
        enrichmentData: enrichment,
        emailConfidence,
        status: "new",
      });
    }

    const rows = await createLeadsBulk(inserts, client);
    const leads = rows.map((r) => ({ ...mapLeadRow(r), saved: false }));

    return {
      search: {
        id: search.id,
        niche: search.niche,
        city: search.city,
        state: search.state,
        requestedCount: search.requested_count,
        source: search.source,
        status: search.status,
        createdAt: search.created_at.toISOString(),
      },
      leads,
      meta: {
        page: 1,
        limit: leads.length,
        total: leads.length,
        sort: "score",
      },
    };
  });
}
