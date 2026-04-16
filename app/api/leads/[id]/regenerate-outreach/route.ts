import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { regenerateOutreachForLead } from "@/lib/pipeline/regenerate-outreach";
import { jsonError } from "@/lib/utils/api-error";

type Ctx = { params: { id: string } };

export async function POST(_req: Request, { params }: Ctx) {
  try {
    getPool();
  } catch (e) {
    return jsonError(503, "Database is not configured.", {
      code: "DATABASE_UNAVAILABLE",
      details: e instanceof Error ? e.message : e,
    });
  }

  try {
    const lead = await regenerateOutreachForLead(params.id);
    return NextResponse.json({ lead });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === "Lead not found") return jsonError(404, msg);
    console.error("regenerateOutreachForLead", e);
    return jsonError(500, "Could not regenerate outreach", {
      code: "REGENERATE_FAILED",
      details: msg,
    });
  }
}
