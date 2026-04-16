import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { getSavedLeads } from "@/lib/db/leads";
import { jsonError } from "@/lib/utils/api-error";

export async function GET() {
  try {
    getPool();
  } catch (e) {
    return jsonError(503, "Database is not configured.", {
      code: "DATABASE_UNAVAILABLE",
      details: e instanceof Error ? e.message : e,
    });
  }

  try {
    const leads = await getSavedLeads();
    return NextResponse.json({ leads });
  } catch (e) {
    console.error("getSavedLeads", e);
    return jsonError(500, "Could not load saved leads", {
      code: "SAVED_LEADS_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}
