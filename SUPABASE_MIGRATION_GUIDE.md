# GSF Radar — Supabase Migration & Rollback Guide

## Overview
All client-facing database operations in GSF Radar go through authenticated Next.js App Router API routes (`/api/opportunities/status`, `/api/newsletter`) using the server-only `supabaseAdmin` client (`SUPABASE_SERVICE_ROLE_KEY`). Direct browser PostgREST access via `NEXT_PUBLIC_SUPABASE_ANON_KEY` is intentionally disabled.

## Migration File
- Path: `cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql`
- Behavior:
  - Runs atomically inside `BEGIN; ... COMMIT;`.
  - Enables Row Level Security (`ENABLE ROW LEVEL SECURITY`) on `public.tracked_opportunities` and `public.newsletter_subscribers`.
  - Revokes `ALL` table privileges from `anon` and `authenticated`.
  - Creates explicit `AS RESTRICTIVE` `USING (false) WITH CHECK (false)` policies for `anon` and `authenticated`.
- Compatibility & Safety:
  - Non-destructive: does not drop tables, columns, indexes, or rows.
  - Idempotent: uses `IF EXISTS` and `DROP POLICY IF EXISTS` before `CREATE POLICY`.
  - `service_role` bypasses RLS strictly inside server-only API routes, where `user_id` is always derived from Firebase Admin token verification (`getVerifiedServerUser`).

## Execution Steps
1. Open Supabase Dashboard -> **SQL Editor**.
2. Paste and run `cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql`.
3. Paste and run `SUPABASE_SECURITY_VERIFICATION.sql` and confirm:
   - `rls_enabled = true` for `tracked_opportunities` and `newsletter_subscribers`.
   - Zero rows returned for `anon` / `authenticated` in `role_table_grants`.

## Rollback Instructions (Emergency Only)
If you ever need to revert the restrictive policies (not recommended for production):
```sql
BEGIN;
DROP POLICY IF EXISTS "deny_all_anon_tracked_opportunities" ON public.tracked_opportunities;
DROP POLICY IF EXISTS "deny_all_anon_newsletter_subscribers" ON public.newsletter_subscribers;
COMMIT;
```
