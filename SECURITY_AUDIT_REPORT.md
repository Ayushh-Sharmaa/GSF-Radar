# GSF Radar — Security Audit Report

**Audit Date:** 2026-12-08  
**Target:** `cloud-loop-app/` (Next.js App Router, Firebase Auth, Supabase, Vercel)  
**Scope:** Source code, dependencies, API endpoints, Supabase integration, HTTP security headers, browser bundles, and Git history.

---

## Executive Summary
A full-stack security audit and hardening pass was performed across the GSF Radar repository (`317` tracked files). No private credentials exist in current `HEAD` tracked files. Legacy JWT (`eyJhbGciOi...`) and Clerk (`sk_live_...`) strings were detected in older historical commits (`05fb872`, `c37d928`, `078b072`) prior to removal and migration. Application-layer hardening was implemented across all API routes, HTTP security headers, Content Security Policy, source-map suppression, Supabase least-privilege RLS migration SQL, and automated CI security scanning.

---

## Severity-Classified Findings & Remediation

### 1. Critical / High — Next.js Framework Advisories (`next@16.2.10`)
- **Affected Location:** `cloud-loop-app/package.json`, `cloud-loop-app/package-lock.json`
- **Root Cause:** `next@16.2.10` had published Critical/High advisories (App Router Proxy/Middleware bypass, Image Optimization SSRF/RCE, Server Actions DoS, PostCSS/sharp transitive issues).
- **Impact:** Potential request/cache/proxy bypass or DoS in unpatched Next.js versions.
- **Implemented Fix:** Upgraded `next` and `eslint-config-next` to `16.5.1` and ran `npm audit fix` for non-breaking dependency patches.
- **Status:** Fixed & verified via production build.

### 2. High — Historical Credential Exposure in Git History
- **Affected Location:** Commits `05fb872` (`2026-11-09`), `c37d928` (`2026-11-10`), `078b072` (`2026-12-06`)
- **Exposed Types (Redacted):** Legacy JWT (`eyJhbGciOi...`) and Clerk Secret Key (`sk_live_...`) strings existed in early hackathon submission `.env.example` artifacts before deletion in `078b072`.
- **Impact:** Anyone cloning full Git history could extract historical keys if they have not been rotated.
- **Remediation:**
  1. Rotate/revoke any legacy Supabase or Clerk keys created prior to `2026-12-06` if still active.
  2. Rotate the Firebase Admin service account private key shared during setup in Firebase Console.
  3. Optionally scrub historical commits using `git-filter-repo` (requires explicit owner approval and coordinated force-push).
- **Status:** Documented; requires owner rotation/approval (not rewritten automatically).

### 3. High — Supabase Row Level Security (RLS) & Anon Key Exposure Boundary
- **Affected Location:** Supabase tables `tracked_opportunities`, `newsletter_subscribers`
- **Root Cause:** No SQL migration existed in the repository enforcing RLS and revoking `anon`/`authenticated` PostgREST grants.
- **Impact:** If RLS were disabled in Supabase, anyone using `NEXT_PUBLIC_SUPABASE_ANON_KEY` could query or mutate rows directly via PostgREST.
- **Implemented Fix:** Added non-destructive migration [001_enable_rls_and_least_privilege.sql](file:///a:/Github/Cloud-Loop/cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql) enabling RLS, revoking `anon`/`authenticated` grants, and enforcing explicit restrictive deny policies so all access flows exclusively through Firebase-authenticated Next.js API routes (`supabaseAdmin`).
- **Status:** Migration SQL created; awaiting manual execution in Supabase SQL Editor.

### 4. Medium — Missing Rate Limiting, Payload Bounds & Status Allowlist on API Endpoints
- **Affected Locations:**
  - `cloud-loop-app/src/app/api/auth/session/route.ts`
  - `cloud-loop-app/src/app/api/opportunities/status/route.ts`
  - `cloud-loop-app/src/app/api/newsletter/route.ts`
  - `cloud-loop-app/src/app/api/events/my-2027-register/route.ts`
  - `cloud-loop-app/src/app/api/opportunities/route.ts`
- **Root Cause:** Public POST routes lacked IP rate limiting, payload size caps (`Content-Length`), and strict status/ID allowlist validation (potential spam/flooding or mass-assignment/oversized query params).
- **Implemented Fix:** Added [rateLimit.ts](file:///a:/Github/Cloud-Loop/cloud-loop-app/src/lib/security/rateLimit.ts) (`429` + `Retry-After`) and [validation.ts](file:///a:/Github/Cloud-Loop/cloud-loop-app/src/lib/security/validation.ts) (`413` oversized check, strict `opportunityId` regex, `ALLOWED_OPPORTUNITY_STATUSES`, clamped strings, `opportunities` `limit <= 100`), plus sanitized generic `500` error responses.
- **Status:** Fixed & verified.

### 5. Medium — Missing Production HTTP Security Headers & Source Map Exposure Control
- **Affected Location:** `cloud-loop-app/next.config.ts`
- **Root Cause:** Only `Cross-Origin-Opener-Policy` was configured; `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, `CSP`, `poweredByHeader: false`, and `productionBrowserSourceMaps: false` were missing.
- **Implemented Fix:** Added all standard security headers and Firebase-compatible `Content-Security-Policy` to `next.config.ts`.
- **Status:** Fixed & verified.

### 6. Low — Remaining Transitive `@grpc/grpc-js` Advisory inside `firebase`
- **Affected Location:** `firebase` (`@firebase/firestore` -> `@grpc/grpc-js`)
- **Root Cause:** `firebase` umbrella package bundles `@firebase/firestore` even though the app uses only `firebase/app`, `firebase/auth`, and `firebase/analytics`.
- **Impact:** Low/Not Exploitable in this app — Firestore client/server gRPC channels are never initialized or exposed.
- **Status:** Accepted / monitored (`npm audit fix --force` would downgrade `firebase` to breaking `9.x`).
