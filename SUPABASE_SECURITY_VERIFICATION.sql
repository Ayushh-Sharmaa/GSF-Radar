-- GSF Radar — Supabase Security Verification Script (Read-Only)
-- Run in Supabase Dashboard SQL Editor after executing:
--   cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql

-- 1. Verify RLS is enabled on all public application tables
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. Verify restrictive RLS policies exist for anon and authenticated
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. Verify anon and authenticated have ZERO table privileges on private tables
SELECT
  table_schema,
  table_name,
  grantee,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

-- 4. Inspect any public views or RPC functions exposed to anon/authenticated
SELECT
  routine_schema,
  routine_name,
  security_type
FROM information_schema.routines
WHERE routine_schema = 'public'
ORDER BY routine_name;

-- 5. Verify storage buckets are not unexpectedly public
SELECT
  id,
  name,
  public
FROM storage.buckets
ORDER BY name;
