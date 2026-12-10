-- Non-destructive migration for global GSF Insider thread upvote counts
-- Purpose:
--   1. Store shared upvote counts across all users and serverless instances.
--   2. Enforce RLS and revoke direct anon/authenticated access so updates go
--      strictly through the rate-limited Next.js API route (/api/insider/upvotes).

BEGIN;

CREATE TABLE IF NOT EXISTS public.insider_thread_upvotes (
  slug text PRIMARY KEY,
  upvote_count integer NOT NULL DEFAULT 0 CHECK (upvote_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.insider_thread_upvotes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.insider_thread_upvotes FROM anon, authenticated;

DROP POLICY IF EXISTS "deny_all_anon_insider_thread_upvotes" ON public.insider_thread_upvotes;
CREATE POLICY "deny_all_anon_insider_thread_upvotes"
  ON public.insider_thread_upvotes
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

COMMIT;
