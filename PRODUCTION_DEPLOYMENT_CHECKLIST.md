# GSF Radar — Production Deployment Checklist

## Pre-Deployment Gates
1. **Supabase RLS Migration:**
   - Open Supabase Dashboard -> SQL Editor.
   - Run `cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql`.
   - Run `SUPABASE_SECURITY_VERIFICATION.sql` and confirm `rowsecurity = true` and `0` grants for `anon`/`authenticated`.
2. **Vercel Environment Variables (`cloud-loop-app`):**
   - Confirm `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (with escaped `\n`), `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_SHEETS_WEBHOOK_URL`, and `MY_2027_SHEETS_WEBHOOK_URL` are set in Production/Preview as intended.
   - Optional (recommended for multi-region rate limiting): set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (free tier supported).
3. **Vercel Security Settings:**
   - Enable **Vercel Deployment Protection** (Standard / Vercel Authentication) on Preview Deployments so internal preview URLs are not publicly exposed.
   - Restrict `NEXT_PUBLIC_FIREBASE_API_KEY` in Google Cloud Console by HTTP referrer (`https://gsf-radar.vercel.app/*`, `http://localhost:3000/*`).
4. **Custom Domain Email DNS (Only if attaching a custom domain):**
   - Add SPF TXT (`@`): `v=spf1 -all` (if not sending mail from the domain).
   - Add DMARC TXT (`_dmarc`): `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;`.

## Post-Deployment Verification
1. Verify `https://gsf-radar.vercel.app/.well-known/security.txt` returns `200 OK`.
2. Re-run the external security scanner against `https://gsf-radar.vercel.app/` and confirm `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `security.txt` findings are resolved.
3. Open browser DevTools Console on `/`, `/sign-in`, `/dashboard`, and `/events/my-2027-make-it-happen-night` to confirm zero CSP violations.
4. Test Google Sign-In, opportunity bookmarking (`POST /api/opportunities/status`), newsletter signup, and My 2027 event registration end-to-end.
