-- Phase 3: enrichment, email confidence, pipeline status, follow-up outreach, place metadata

ALTER TABLE leads ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS place_id text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS enrichment_data jsonb;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS email_confidence text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS follow_up_email text;

ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_status_check;
ALTER TABLE leads ADD CONSTRAINT leads_status_check CHECK (
  status IN ('new', 'contacted', 'replied', 'closed')
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
