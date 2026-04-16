import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { getRecentSearches } from "@/lib/db/searches";
import type { RecentSearchItem } from "@/types/api";
import { jsonError } from "@/lib/utils/api-error";

function toRecent(s: Awaited<ReturnType<typeof getRecentSearches>>[number]): RecentSearchItem {
  return {
    id: s.id,
    niche: s.niche,
    city: s.city,
    state: s.state,
    requestedCount: s.requested_count,
    source: s.source,
    createdAt: s.created_at.toISOString(),
  };
}

export async function GET() {
  try {
    getPool();
  } catch (e) {
    return jsonError(
      503,
      "Database is not configured. Set DATABASE_URL and run npm run db:migrate.",
      { code: "DATABASE_UNAVAILABLE", details: e instanceof Error ? e.message : e }
    );
  }

  try {
    const rows = await getRecentSearches(25);
    return NextResponse.json({ searches: rows.map(toRecent) });
  } catch (e) {
    console.error("getRecentSearches", e);
    return jsonError(500, "Could not load recent searches", {
      code: "RECENT_SEARCHES_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}
