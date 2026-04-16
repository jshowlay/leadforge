import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { getLeadById, saveLead, unsaveLead } from "@/lib/db/leads";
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

  const lead = await getLeadById(params.id);
  if (!lead) return jsonError(404, "Lead not found");

  try {
    await saveLead(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("saveLead", e);
    return jsonError(500, "Could not save lead", {
      code: "SAVE_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    getPool();
  } catch (e) {
    return jsonError(503, "Database is not configured.", {
      code: "DATABASE_UNAVAILABLE",
      details: e instanceof Error ? e.message : e,
    });
  }

  try {
    await unsaveLead(params.id);
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("unsaveLead", e);
    return jsonError(500, "Could not remove saved lead", {
      code: "UNSAVE_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}
