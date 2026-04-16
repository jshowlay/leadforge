import { NextResponse } from "next/server";

import { getPool } from "@/lib/db/client";
import { jsonError } from "@/lib/utils/api-error";
import { executeLeadSearch } from "@/lib/pipeline/execute-search";
import { bodyToSearchInput, searchBodySchema } from "@/lib/validation/search";
import {
  getCachedSearchResponse,
  setCachedSearchResponse,
  shouldThrottleDuplicateSearch,
} from "@/lib/cache/search-cache";
import { getResolvedLeadProvider } from "@/lib/providers/leads/factory";
import { MockLeadProvider } from "@/lib/providers/leads/mock-lead-provider";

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

  const parsed = searchBodySchema.safeParse(json);
  if (!parsed.success) {
    return jsonError(400, "Validation failed", {
      code: "VALIDATION_ERROR",
      details: parsed.error.flatten(),
    });
  }

  const resolved = getResolvedLeadProvider();
  const input = bodyToSearchInput(parsed.data);

  const cached = getCachedSearchResponse(input, resolved.dataSource);
  if (cached) {
    return NextResponse.json(cached);
  }

  if (shouldThrottleDuplicateSearch(input, resolved.dataSource)) {
    return jsonError(429, "Please wait a few seconds before repeating the same search.", {
      code: "RATE_LIMIT",
    });
  }

  try {
    const result = await executeLeadSearch(input, resolved);
    setCachedSearchResponse(input, resolved.dataSource, result);
    return NextResponse.json(result);
  } catch (e) {
    // If a live provider is configured but unavailable/misconfigured at runtime,
    // degrade gracefully to mock so the product remains usable.
    if (resolved.dataSource !== "mock") {
      try {
        const fallback = await executeLeadSearch(input, {
          provider: new MockLeadProvider(),
          dataSource: "mock",
        });
        // Cache under the originally requested source key to prevent repeated failures.
        setCachedSearchResponse(input, resolved.dataSource, fallback);
        return NextResponse.json(fallback, {
          headers: { "x-leadforge-provider-fallback": "mock" },
        });
      } catch (fallbackErr) {
        console.error("executeLeadSearch fallback", fallbackErr);
      }
    }

    console.error("executeLeadSearch", e);
    return jsonError(500, "Could not complete search", {
      code: "SEARCH_FAILED",
      details: e instanceof Error ? e.message : String(e),
    });
  }
}
