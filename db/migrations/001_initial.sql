-- LeadForge Phase 2 schema (Neon / Postgres)
-- Run: npm run db:migrate  (requires DATABASE_URL)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  niche text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  requested_count integer NOT NULL,
  source text NOT NULL DEFAULT 'mock',
  status text NOT NULL DEFAULT 'completed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  search_id uuid NOT NULL REFERENCES searches(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  website text,
  phone text,
  email text,
  rating numeric,
  review_count integer,
  score integer NOT NULL,
  priority text NOT NULL,
  score_reason text NOT NULL,
  service_to_pitch text NOT NULL,
  outreach_email text NOT NULL,
  call_opener text NOT NULL,
  sms_opener text NOT NULL,
  niche text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  source text NOT NULL DEFAULT 'mock',
  signal_breakdown jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT saved_leads_lead_id_key UNIQUE (lead_id)
);

CREATE TABLE IF NOT EXISTS outreach_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  channel text NOT NULL,
  content text NOT NULL,
  model text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_searches_created_at ON searches (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_search_id ON leads (search_id);
CREATE INDEX IF NOT EXISTS idx_saved_leads_created_at ON saved_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outreach_lead_id ON outreach_generations (lead_id);
