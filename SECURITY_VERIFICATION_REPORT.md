# GSF Radar — Independent Security Verification Report

**Date:** 2026-12-08  
**Verified Commit / Working Tree:** Post-`4489002` local remediation (clean `next build --webpack` + live `next start -p 3099`)

---

## Automated Verification Evidence

| Check | Command | Exit Code | Result |
|---|---|---:|---|
| Secret Scan (Working Tree) | `node scripts/secret-scan.mjs --strict` | `0` | `328` tracked files scanned; `TRACKED_FINDINGS: []` |
| Secret Scan (Git History) | `node scripts/secret-scan.mjs --history` | `0` | All `463` commits inspected; 0 live `service_role` or `sk_live_` secrets found |
| Auth & Redirect Regression | `node scripts/verify-auth-security.mjs` | `0` | `6/6` open-redirect guards, key normalization, `96` client files clean, `proxy.ts` isolated |
| TypeScript Check | `npx tsc --noEmit` | `0` | `0` type errors |
| ESLint Check | `npm run lint` | `0` | `0` errors (`1` pre-existing warning in `src/app/dashboard/page.tsx:38`) |
| Dependency Audit (Full) | `npm audit` | `0` | `found 0 vulnerabilities` |
| Dependency Audit (Prod) | `npm audit --omit=dev` | `0` | `found 0 vulnerabilities` |
| Production Build | `npx next build --webpack` (with `@next/swc-wasm-nodejs` local fallback) | `0` | `18/18` static routes + dynamic/API routes built |
| Link Integrity | `node scripts/check_links.mjs` | `0` | All internal links valid |
| Bundle & Source Map Check | `.next/static` + `.next/server/app` scan | `0` | `STATIC_MAPS=0`, `STATIC_LEAKS=0`, `actualSecretLeaks=0` (`128` artifacts scanned) |
| Live HTTP & API Security Suite | `api_security_test.mjs` vs `next start -p 3099` | `0` | `31/31` assertions passed (`failedCount: 0`) |

---

## Live HTTP & API Security Test Breakdown (`31/31` Passed)
- **Headers & `security.txt`**: `200` on `/` and `/.well-known/security.txt`, strict `Content-Security-Policy` (`default-src 'self'`, no `*.firebaseio.com` / `*.supabase.co`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Powered-By` stripped, `X-Robots-Tag: noindex, nofollow` on `/api/*`.
- **Auth & CSRF (`/api/auth/session`)**: Missing/invalid `x-requested-with` header -> `403`; `text/plain` -> `415`; malformed JSON -> `400`; `DELETE` without CSRF -> `403`.
- **Opportunities (`/api/opportunities`, `/api/opportunities/status`)**: `limit=9999` clamped cleanly (`200`); `POST /api/opportunities` -> `405`; unauthenticated `POST /api/opportunities/status` -> `401`; forged `Authorization: Bearer` -> `401`.
- **Newsletter (`/api/newsletter`)**: `GET` -> `405`; `text/plain` -> `415`; malformed JSON -> `400`; invalid fields -> `400`; oversized >4096 bytes -> `413`; repeated requests -> `429` with `Retry-After: 900`.
- **Event Registration (`/api/events/my-2027-register`)**: `GET` -> `200`; `text/plain` -> `415`; malformed JSON -> `400`; oversized >4096 bytes -> `413`.

---

## Explicitly Unverified Items (External / Live Infrastructure)
- **Live Gitleaks CLI locally:** `UNVERIFIED` locally (`gitleaks` binary not installed on Windows; runs in GitHub Actions CI via `.github/workflows/security.yml`).
- **Live Supabase RLS & Table Schema:** `UNVERIFIED` until `001_enable_rls_and_least_privilege.sql` and `SUPABASE_SECURITY_VERIFICATION.sql` are run in Supabase Dashboard.
- **Live `gsf-radar.vercel.app` headers & browser CSP console:** `UNVERIFIED` until the new build is deployed to Vercel.
- **Live Firebase `idToken` multi-user cross-account test:** Authenticated `POST /api/auth/session` returned `503` locally because `FIREBASE_PRIVATE_KEY` is intentionally unset in local `.env` (stored in Vercel env vars); cross-account isolation (`eq("user_id", user.uid)`) verified by code inspection (`UNVERIFIED` live with two real Firebase tokens).
