import type { Lead } from "@/types/lead";

export type ApiErrorBody = {
  error: string;
  code?: string;
  details?: unknown;
};

export type SearchListMeta = {
  page: number;
  limit: number;
  total: number;
  sort: string;
};

export type SearchResponse = {
  search: {
    id: string;
    niche: string;
    city: string;
    state: string;
    requestedCount: number;
    source: string;
    status: string;
    createdAt: string;
  };
  leads: Lead[];
  meta?: SearchListMeta;
};

export type RecentSearchItem = {
  id: string;
  niche: string;
  city: string;
  state: string;
  requestedCount: number;
  source: string;
  createdAt: string;
};
