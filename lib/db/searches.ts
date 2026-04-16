import type { PoolClient } from "pg";

import { getPool } from "@/lib/db/client";

export type SearchRow = {
  id: string;
  user_id: string | null;
  niche: string;
  city: string;
  state: string;
  requested_count: number;
  source: string;
  status: string;
  created_at: Date;
};

export async function createSearch(
  input: {
    niche: string;
    city: string;
    state: string;
    requestedCount: number;
    source: string;
    userId?: string | null;
    status?: string;
  },
  client?: PoolClient
): Promise<SearchRow> {
  const q = `
    INSERT INTO searches (user_id, niche, city, state, requested_count, source, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `;
  const values = [
    input.userId ?? null,
    input.niche,
    input.city,
    input.state,
    input.requestedCount,
    input.source,
    input.status ?? "completed",
  ];
  if (client) {
    const { rows } = await client.query<SearchRow>(q, values);
    return rows[0]!;
  }
  const { rows } = await getPool().query<SearchRow>(q, values);
  return rows[0]!;
}

export async function getSearchById(id: string): Promise<SearchRow | null> {
  const { rows } = await getPool().query<SearchRow>(
    `SELECT * FROM searches WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function getRecentSearches(limit = 20): Promise<SearchRow[]> {
  const { rows } = await getPool().query<SearchRow>(
    `SELECT * FROM searches ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return rows;
}
