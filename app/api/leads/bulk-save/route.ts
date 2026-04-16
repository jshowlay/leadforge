import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { saveLead } from "@/lib/db/leads";
import { jsonError } from "@/lib/utils/api-error";
import { bulkLeadIdsSchema } from "@/lib/validation/bulk";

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

  for (const id of parsed.data.leadIds) {
    await saveLead(id);
  }

  return NextResponse.json({ saved: parsed.data.leadIds.length });
}
