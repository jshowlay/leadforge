import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { jsonError } from "@/lib/utils/api-error";
import { bulkLeadIdsSchema } from "@/lib/validation/bulk";
import { regenerateOutreachForLead } from "@/lib/pipeline/regenerate-outreach";

export async function POST(req: Request) {
  try {
    getPool();
  } catch (e) {
    return jsonError(
      503,
      "Database is not configured. Set DATABASE_URL and run npm run db:migrate.",
      { code: "DATABASE_UNAVAILABLE", details: e instanceof Error ? e.message : e }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsed = bulkLeadIdsSchema.safeParse(json);
  if (!parsed.success) {
    return jsonError(400, "Validation failed", {
      code: "VALIDATION_ERROR",
      details: parsed.error.flatten(),
    });
  }

  const results: { leadId: string; ok: boolean; error?: string }[] = [];

  for (const leadId of parsed.data.leadIds) {
    try {
      await regenerateOutreachForLead(leadId);
      results.push({ leadId, ok: true });
    } catch (e) {
      results.push({
        leadId,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return NextResponse.json({ results });
}
