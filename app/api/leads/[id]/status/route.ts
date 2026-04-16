import { NextResponse } from "next/server";
import { z } from "zod";

import { getPool } from "@/lib/db/client";
import { getLeadById, updateLeadStatus } from "@/lib/db/leads";
import { jsonError } from "@/lib/utils/api-error";
import type { LeadStatus } from "@/types/enrichment";

const bodySchema = z.object({
  status: z.enum(["new", "contacted", "replied", "closed"]),
});

type RouteContext = { params: { id: string } };

export async function PATCH(req: Request, context: RouteContext) {
  try {
    getPool();
  } catch (e) {
    return jsonError(
      503,
      "Database is not configured. Set DATABASE_URL and run npm run db:migrate.",
      { code: "DATABASE_UNAVAILABLE", details: e instanceof Error ? e.message : e }
    );
  }

  const { id } = context.params;
  if (!id) return jsonError(400, "Missing lead id");

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return jsonError(400, "Validation failed", {
      code: "VALIDATION_ERROR",
      details: parsed.error.flatten(),
    });
  }

  const existing = await getLeadById(id);
  if (!existing) return jsonError(404, "Lead not found");

  await updateLeadStatus(id, parsed.data.status as LeadStatus);
  const next = await getLeadById(id);
  return NextResponse.json({ lead: next });
}
