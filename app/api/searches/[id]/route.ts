import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { countLeadsBySearchId, getLeadsBySearchId } from "@/lib/db/leads";
import { getSearchById } from "@/lib/db/searches";
import type { SearchResponse } from "@/types/api";
import { jsonError } from "@/lib/utils/api-error";
import { searchQuerySchema } from "@/lib/validation/search";

type RouteContext = { params: { id: string } };

export async function GET(req: Request, context: RouteContext) {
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
  if (!id) return jsonError(400, "Missing search id");

  const search = await getSearchById(id);
  if (!search) return jsonError(404, "Search not found");

  const sp = new URL(req.url).searchParams;
  const parsed = searchQuerySchema.safeParse({
    sort: sp.get("sort") || undefined,
    priority: sp.get("priority") || undefined,
    status: sp.get("status") || undefined,
    page: sp.get("page") || undefined,
    limit: sp.get("limit") || undefined,
  });

  if (!parsed.success) {
    return jsonError(400, "Invalid query", {
      code: "VALIDATION_ERROR",
      details: parsed.error.flatten(),
    });
  }

  const sort = parsed.data.sort ?? "score";
  const page = parsed.data.page;
  const limit = parsed.data.limit;

  try {
    const [leads, total] = await Promise.all([
      getLeadsBySearchId(id, {
        sort,
        priority: parsed.data.priority,
        status: parsed.data.status,
        limit,
        offset: (page - 1) * limit,
      }),
      countLeadsBySearchId(id, {
        priority: parsed.data.priority,
        status: parsed.data.status,
      }),
    ]);

    const payload: SearchResponse = {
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
        page,
        limit,
        total,
        sort,
      },
    };
    return NextResponse.json(payload);
  } catch (e) {
    console.error("getSearch", e);
    return jsonError(500, "Could not load search", {
      code: "SEARCH_LOAD_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}
