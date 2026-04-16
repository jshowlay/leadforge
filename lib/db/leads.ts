import type { PoolClient } from "pg";

import { getPool } from "@/lib/db/client";
import type { Lead, LeadPriority } from "@/types/lead";
import type { EmailConfidence, LeadStatus, WebsiteEnrichmentResult } from "@/types/enrichment";
import type { LeadSignalBreakdown, LeadSignals } from "@/types/signals";

function defaultSignals(partial?: Partial<LeadSignals>): LeadSignals {
  return {
    hasWebsite: false,
    hasEmail: false,
    rating: 0,
    reviewCount: 0,
    hasStrongReviews: false,
    hasWeakReviewVolume: false,
    hasWeakDigitalTrust: false,
    likelyNeedsSeo: false,
    likelyNeedsConversionHelp: false,
    likelyNeedsReputationHelp: false,
    likelyNeedsSocialHelp: false,
    hasBookingIntent: false,
    hasClearCta: false,
    hasContactPageHint: false,
    hasFormOnSite: false,
    hasSeoBasics: false,
    enrichmentUnknown: true,
    ...partial,
  };
}

function parseSignalBreakdown(raw: unknown): LeadSignalBreakdown | undefined {
  if (raw == null) return undefined;
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  if (
    typeof obj === "object" &&
    obj !== null &&
    "signals" in obj &&
    "contributors" in obj
  ) {
    const o = obj as LeadSignalBreakdown;
    return {
      contributors: o.contributors ?? {},
      signals: defaultSignals(o.signals),
    };
  }
  return undefined;
}

function parseEnrichment(raw: unknown): WebsiteEnrichmentResult | null {
  if (raw == null) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as WebsiteEnrichmentResult;
    } catch {
      return null;
    }
  }
  if (typeof raw === "object") return raw as WebsiteEnrichmentResult;
  return null;
}

function parseLeadStatus(raw: string | null | undefined): LeadStatus {
  if (raw === "contacted" || raw === "replied" || raw === "closed" || raw === "new") return raw;
  return "new";
}

function parseEmailConfidence(raw: string | null | undefined): EmailConfidence | null {
  if (raw === "low" || raw === "medium" || raw === "high") return raw;
  return null;
}

export type LeadRow = {
  id: string;
  search_id: string;
  business_name: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  rating: string | null;
  review_count: number | null;
  score: number;
  priority: string;
  score_reason: string;
  service_to_pitch: string;
  outreach_email: string;
  follow_up_email: string | null;
  call_opener: string;
  sms_opener: string;
  niche: string;
  city: string;
  state: string;
  source: string;
  signal_breakdown: unknown;
  created_at: Date;
  saved?: boolean;
  address?: string | null;
  category?: string | null;
  place_id?: string | null;
  enrichment_data?: unknown;
  email_confidence?: string | null;
  status?: string | null;
};

export function mapLeadRow(row: LeadRow): Lead {
  return {
    id: row.id,
    searchId: row.search_id,
    businessName: row.business_name,
    website: row.website ?? "",
    phone: row.phone ?? "",
    email: row.email,
    rating: row.rating != null ? Number(row.rating) : 0,
    reviewCount: row.review_count ?? 0,
    score: row.score,
    priority: row.priority as LeadPriority,
    scoreReason: row.score_reason,
    serviceToPitch: row.service_to_pitch,
    outreachEmail: row.outreach_email,
    followUpEmail: row.follow_up_email ?? "",
    callOpener: row.call_opener,
    smsOpener: row.sms_opener,
    city: row.city,
    state: row.state,
    niche: row.niche,
    address: row.address ?? "",
    category: row.category ?? "",
    placeId: row.place_id ?? "",
    emailConfidence: parseEmailConfidence(row.email_confidence ?? undefined),
    status: parseLeadStatus(row.status ?? undefined),
    enrichmentData: parseEnrichment(row.enrichment_data),
    source: row.source,
    signalBreakdown: parseSignalBreakdown(row.signal_breakdown),
    saved: row.saved ?? false,
  };
}

export type LeadInsert = {
  id: string;
  searchId: string;
  businessName: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  rating: number;
  reviewCount: number;
  score: number;
  priority: string;
  scoreReason: string;
  serviceToPitch: string;
  outreachEmail: string;
  followUpEmail: string;
  callOpener: string;
  smsOpener: string;
  niche: string;
  city: string;
  state: string;
  source: string;
  signalBreakdown: LeadSignalBreakdown | null;
  address?: string | null;
  category?: string | null;
  placeId?: string | null;
  enrichmentData?: WebsiteEnrichmentResult | null;
  emailConfidence?: EmailConfidence | null;
  status?: LeadStatus;
};

export async function createLeadsBulk(
  leads: LeadInsert[],
  client: PoolClient
): Promise<LeadRow[]> {
  if (!leads.length) return [];
  const inserted: LeadRow[] = [];
  for (const l of leads) {
    const { rows } = await client.query<LeadRow>(
      `INSERT INTO leads (
        id, search_id, business_name, website, phone, email, rating, review_count,
        score, priority, score_reason, service_to_pitch, outreach_email, follow_up_email,
        call_opener, sms_opener,
        niche, city, state, source, signal_breakdown,
        address, category, place_id, enrichment_data, email_confidence, status
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,
        $9,$10,$11,$12,$13,$14,$15,$16,
        $17,$18,$19,$20,$21::jsonb,
        $22,$23,$24,$25::jsonb,$26,$27
      ) RETURNING *`,
      [
        l.id,
        l.searchId,
        l.businessName,
        l.website,
        l.phone,
        l.email,
        l.rating,
        l.reviewCount,
        l.score,
        l.priority,
        l.scoreReason,
        l.serviceToPitch,
        l.outreachEmail,
        l.followUpEmail,
        l.callOpener,
        l.smsOpener,
        l.niche,
        l.city,
        l.state,
        l.source,
        l.signalBreakdown != null ? JSON.stringify(l.signalBreakdown) : null,
        l.address ?? null,
        l.category ?? null,
        l.placeId ?? null,
        l.enrichmentData != null ? JSON.stringify(l.enrichmentData) : null,
        l.emailConfidence ?? null,
        l.status ?? "new",
      ]
    );
    inserted.push(rows[0]!);
  }
  return inserted;
}

export async function countLeadsBySearchId(
  searchId: string,
  opts?: { priority?: LeadPriority; status?: LeadStatus }
): Promise<number> {
  const params: unknown[] = [searchId];
  let where = "search_id = $1";
  if (opts?.priority) {
    params.push(opts.priority);
    where += ` AND priority = $${params.length}`;
  }
  if (opts?.status) {
    params.push(opts.status);
    where += ` AND status = $${params.length}`;
  }
  const { rows } = await getPool().query<{ c: string }>(
    `SELECT COUNT(*)::text AS c FROM leads WHERE ${where}`,
    params
  );
  return Number(rows[0]?.c ?? 0);
}

export async function getLeadsBySearchId(
  searchId: string,
  opts?: {
    sort?: "score" | "rating" | "reviews";
    priority?: LeadPriority;
    status?: LeadStatus;
    limit?: number;
    offset?: number;
  }
): Promise<Lead[]> {
  const sort = opts?.sort ?? "score";
  const order =
    sort === "rating"
      ? "l.rating DESC NULLS LAST, l.score DESC"
      : sort === "reviews"
        ? "l.review_count DESC NULLS LAST, l.score DESC"
        : "l.score DESC";

  const limit = Math.min(Math.max(opts?.limit ?? 25, 1), 100);
  const offset = Math.max(opts?.offset ?? 0, 0);

  const params: unknown[] = [searchId];
  let where = "l.search_id = $1";
  if (opts?.priority) {
    params.push(opts.priority);
    where += ` AND l.priority = $${params.length}`;
  }
  if (opts?.status) {
    params.push(opts.status);
    where += ` AND l.status = $${params.length}`;
  }
  params.push(limit, offset);

  const q = `
    SELECT l.*, EXISTS (SELECT 1 FROM saved_leads s WHERE s.lead_id = l.id) AS saved
    FROM leads l
    WHERE ${where}
    ORDER BY ${order}
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `;

  const { rows } = await getPool().query<LeadRow>(q, params);
  return rows.map(mapLeadRow);
}

export async function getLeadById(id: string): Promise<Lead | null> {
  const { rows } = await getPool().query<LeadRow>(
    `SELECT l.*, EXISTS (SELECT 1 FROM saved_leads s WHERE s.lead_id = l.id) AS saved
     FROM leads l WHERE l.id = $1`,
    [id]
  );
  const row = rows[0];
  return row ? mapLeadRow(row) : null;
}

export async function updateLeadOutreach(
  leadId: string,
  outreach: {
    outreachEmail: string;
    followUpEmail: string;
    callOpener: string;
    smsOpener: string;
  },
  client?: PoolClient
): Promise<void> {
  const q = `
    UPDATE leads SET
      outreach_email = $2,
      follow_up_email = $3,
      call_opener = $4,
      sms_opener = $5
    WHERE id = $1
  `;
  const runner = client ?? getPool();
  await runner.query(q, [
    leadId,
    outreach.outreachEmail,
    outreach.followUpEmail,
    outreach.callOpener,
    outreach.smsOpener,
  ]);
}

export async function updateLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  await getPool().query(`UPDATE leads SET status = $2 WHERE id = $1`, [leadId, status]);
}

export async function saveLead(leadId: string): Promise<void> {
  await getPool().query(
    `INSERT INTO saved_leads (lead_id) VALUES ($1) ON CONFLICT (lead_id) DO NOTHING`,
    [leadId]
  );
}

export async function unsaveLead(leadId: string): Promise<void> {
  await getPool().query(`DELETE FROM saved_leads WHERE lead_id = $1`, [leadId]);
}

export async function getSavedLeads(): Promise<Lead[]> {
  const { rows } = await getPool().query<LeadRow>(
    `SELECT l.*, true AS saved
     FROM saved_leads s
     JOIN leads l ON l.id = s.lead_id
     ORDER BY s.created_at DESC`
  );
  return rows.map(mapLeadRow);
}

export async function createOutreachGeneration(
  input: {
    leadId: string;
    channel: string;
    content: string;
    model?: string | null;
  },
  client?: PoolClient
): Promise<void> {
  const q = `
    INSERT INTO outreach_generations (lead_id, channel, content, model)
    VALUES ($1, $2, $3, $4)
  `;
  const runner = client ?? getPool();
  await runner.query(q, [
    input.leadId,
    input.channel,
    input.content,
    input.model ?? null,
  ]);
}
