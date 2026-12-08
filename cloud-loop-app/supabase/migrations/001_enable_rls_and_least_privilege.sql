-- Non-destructive Supabase Security Hardening Migration for GSF Radar
-- Purpose:
--   1. Enable Row Level Security (RLS) on application tables so the public
--      NEXT_PUBLIC_SUPABASE_ANON_KEY cannot be used to read/write private rows directly.
--   2. Apply least-privilege grants: revoke direct table access from anon & authenticated
--      roles because all reads/writes are authenticated via Firebase Admin SDK in Next.js
--      API routes using the server-only SUPABASE_SERVICE_ROLE_KEY.
--   3. Preserve all existing rows, columns, and indexes without deleting data.

BEGIN;

-- Enable RLS on tracked_opportunities
ALTER TABLE IF EXISTS public.tracked_opportunities ENABLE ROW LEVEL SECURITY;

-- Enable RLS on newsletter_subscribers
ALTER TABLE IF EXISTS public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Revoke direct PostgREST access from public anon/authenticated roles
REVOKE ALL ON TABLE public.tracked_opportunities FROM anon, authenticated;
REVOKE ALL ON TABLE public.newsletter_subscribers FROM anon, authenticated;

-- Ensure explicit deny-by-default (service_role bypasses RLS strictly on server)
DROP POLICY IF EXISTS "deny_all_anon_tracked_opportunities" ON public.tracked_opportunities;
CREATE POLICY "deny_all_anon_tracked_opportunities"
  ON public.tracked_opportunities
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

COMMIT;

DROP POLICY IF EXISTS "deny_all_anon_newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "deny_all_anon_newsletter_subscribers"
  ON public.newsletter_subscribers
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

COMMIT;
