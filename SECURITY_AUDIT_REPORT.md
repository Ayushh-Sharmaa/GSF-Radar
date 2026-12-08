# GSF Radar — Security Audit Report

**Audit Date:** 2026-12-08  
**Target:** `cloud-loop-app/` (Next.js `16.5.1`, Firebase Auth, Supabase, Vercel)  
**Production Domain:** `https://gsf-radar.vercel.app/`  
**Verdict:** **CONDITIONALLY PRODUCTION READY** (all code-level fixes implemented and verified; production deployment, Supabase SQL migration execution, historical key rotation, and Vercel Deployment Protection require owner action).

---

## Executive Summary
An independent, multi-phase security audit and remediation pass was completed after commit `4489002`. Every remaining code-level gap discovered during deep inspection—including missing `server-only` build-time guards, chunked/malformed JSON body handling (`413`/`400`/`415`), `x-vercel-forwarded-for` trusted IP extraction + optional Redis-backed distributed rate limiting, unused CSP wildcard origins, `.env.example` real Firebase project values, and `4` transitive `@grpc/grpc-js` / `firebase` advisories—has been fixed and verified.

---

## Findings & Remediation Summary

### 1. High — Transitive `@grpc/grpc-js` Advisories in `firebase@13.4.0`
- **Severity:** High
- **Root Cause:** `@firebase/firestore@4.20.0` (under `firebase@13.4.0`) pinned `@grpc/grpc-js@1.9.16`, which carried `GHSA-m9gg-hp2v-232j` (`<1.13.6`, `getAuthContext` authorization bug) and `GHSA-f596-whhp-79r4` (`<1.13.6`, error message disclosure), while `firebase-admin@14.5.1` already used `@grpc/grpc-js@1.14.7`.
- **Affected Component:** `cloud-loop-app/package.json`, `cloud-loop-app/package-lock.json`
- **Potential Impact:** Flagged 4 high-severity vulnerabilities (`@grpc/grpc-js`, `@firebase/firestore`, `@firebase/firestore-compat`, `firebase`).
- **Implemented Remediation:** Added `"overrides": { "@grpc/grpc-js": ">=1.14.7" }` in `cloud-loop-app/package.json` without downgrading `firebase`.
- **Verification Evidence:** `npm audit` and `npm audit --omit=dev` both returned `found 0 vulnerabilities` after `npm install`.
- **Remaining Manual Action:** None.
- **Deployment-Blocking:** No (resolved).

### 2. High — Historical Credential Exposure Classification
- **Severity:** High (Historical)
- **Root Cause:** Earlier commits across the 463-commit history included `.clerk/.tmp/keyless.json` (`7a02d35`, `1f0d7f4` containing Clerk keyless `pk_test_...` and `sk_test_...` dev tokens) and `.env.example` placeholder prefixes (`05fb872`, `c37d928`, `078b072` containing truncated 36-char JWT header `eyJhbGciOiJI...VCJ9` and `pk_test_placeholder_*` / `sk_test_dummy_*`, NOT production `service_role` or `sk_live_` keys).
- **Affected Component:** Git history (`05fb872`, `c37d928`, `078b072`, `7a02d35`, `1f0d7f4`).
- **Potential Impact:** Anyone cloning full Git history can read historical Clerk keyless dev tokens.
- **Implemented Remediation:** Classified all 463 reachable commits; replaced project-specific Firebase config in `cloud-loop-app/.env.example` with pure placeholders; strengthened `scripts/secret-scan.mjs` (multiline PEM, concatenation, base64 decode, JSON keys, JWT `role` classification).
- **Verification Evidence:** `node scripts/secret-scan.mjs --strict` scanned `328` tracked files with `TRACKED_FINDINGS: []`.
- **Remaining Manual Action:** Rotate any legacy Supabase/Clerk/Firebase keys if previously shared (`CREDENTIAL_ROTATION_GUIDE.md`); optionally rewrite history with `git-filter-repo` upon explicit approval.
- **Deployment-Blocking:** Conditional on verifying whether the Firebase Admin private key or any historical key is still active in production.

### 3. High — Supabase Row Level Security (RLS) & Direct PostgREST Access
- **Severity:** High
- **Root Cause:** `supabase/migrations/001_enable_rls_and_least_privilege.sql` has not yet been executed against the live Supabase database (`UNVERIFIED` live DB state).
- **Affected Component:** `public.tracked_opportunities`, `public.newsletter_subscribers`
- **Potential Impact:** If RLS is disabled in Supabase, `NEXT_PUBLIC_SUPABASE_ANON_KEY` could allow direct PostgREST access.
- **Implemented Remediation:** Wrapped `001_enable_rls_and_least_privilege.sql` in `BEGIN; ... COMMIT;`, created `SUPABASE_SECURITY_VERIFICATION.sql` and `SUPABASE_MIGRATION_GUIDE.md`. All API routes derive `user_id` strictly from `getVerifiedServerUser(req)` (`uid`), never from request body.
- **Verification Evidence:** Static code audit of `/api/opportunities/status` and `/api/newsletter`; live DB execution is `UNVERIFIED`.
- **Remaining Manual Action:** Run `001_enable_rls_and_least_privilege.sql` and `SUPABASE_SECURITY_VERIFICATION.sql` in Supabase Dashboard SQL Editor.
- **Deployment-Blocking:** Yes, until verified in Supabase Dashboard.

### 4. Medium — Missing `server-only` Guards, Chunked Payload Limit & Distributed Rate Limiting
- **Severity:** Medium
- **Root Cause:** Privileged server modules lacked `import "server-only";`; `isOversizedRequest` checked only `Content-Length` (bypassable via `Transfer-Encoding: chunked`) and malformed JSON returned `500` instead of `400`; `rateLimit.ts` used process-local `Map` and trusted `x-forwarded-for` ahead of `x-vercel-forwarded-for`.
- **Affected Component:** `src/config/env.ts`, `src/lib/firebase/admin.ts`, `src/lib/supabase.ts`, `src/lib/auth/server.ts`, `src/lib/security/validation.ts`, `src/lib/security/rateLimit.ts`, and API routes.
- **Implemented Remediation:** Added `server-only` package + `import "server-only";` to all privileged server modules; added `readBoundedJson` (enforcing `application/json` `415`, streaming byte cap `413`, and `400` on malformed JSON); updated `rateLimit.ts` to prefer `x-vercel-forwarded-for` and support Upstash Redis REST (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) with in-memory fallback; added `sec-fetch-site` CSRF check.
- **Verification Evidence:** `31/31` live HTTP & API negative tests passed against `next start -p 3099`; `STATIC_MAPS=0`, `STATIC_LEAKS=0`.
- **Remaining Manual Action:** Configure Upstash Redis / Vercel KV or Vercel WAF Rate Limiting if multi-instance distributed throttling is required under heavy load.
- **Deployment-Blocking:** No (recommended for high traffic).

### 5. Medium / Low — Live Production Headers & DNS Email Records (`gsf-radar.vercel.app`)
- **Severity:** Medium / Low
- **Root Cause:** `gsf-radar.vercel.app` is currently serving an older deployment prior to `4489002` and this audit; SPF/DMARC are DNS TXT records outside application code.
- **Implemented Remediation:** Tightened CSP in `next.config.ts` (removed unused `*.firebaseio.com` and `*.supabase.co` from `connect-src`), added `X-Robots-Tag: noindex, nofollow` on `/api/:path*`, and added `public/.well-known/security.txt`.
- **Verification Evidence:** Verified locally on `next start -p 3099` (`200` on `/` and `/.well-known/security.txt`, all security headers present).
- **Remaining Manual Action:** Push & deploy to Vercel; configure Vercel Deployment Protection for preview branches; configure SPF/DMARC DNS TXT records if attaching a custom domain.
- **Deployment-Blocking:** Deploy required before re-scanning `gsf-radar.vercel.app`.
