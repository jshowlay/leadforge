import { NextResponse } from "next/server";

import type { ApiErrorBody } from "@/types/api";

export function jsonError(
  status: number,
  message: string,
  options?: { code?: string; details?: unknown }
) {
  const body: ApiErrorBody = {
    error: message,
    code: options?.code,
    details: options?.details,
  };
  return NextResponse.json(body, { status });
}
