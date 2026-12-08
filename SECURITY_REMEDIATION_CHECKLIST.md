# GSF Radar — Security Remediation Checklist

## Completed Code-Level Remediations
- [x] **Phase 1:** Classified all `463` reachable Git commits; confirmed `0` production `service_role` or `sk_live_` keys in Git history (only `.clerk/.tmp/keyless.json` dev tokens in `7a02d35` / `1f0d7f4` and `.env.example` placeholder strings).
- [x] **Phase 2:** Replaced real Firebase project values in `cloud-loop-app/.env.example` with placeholders; upgraded `scripts/secret-scan.mjs` (multiline PEM, concatenation, base64 decode, JSON keys, JWT role classification, fallback assignments); tightened `.gitleaks.toml`.
- [x] **Phase 3:** Installed `server-only` and added `import "server-only";` to `src/config/env.ts`, `src/lib/firebase/admin.ts`, `src/lib/supabase.ts`, and `src/lib/auth/server.ts`; isolated `src/config/env.client.ts`.
- [x] **Phase 4:** Wrapped `supabase/migrations/001_enable_rls_and_least_privilege.sql` in `BEGIN; ... COMMIT;` and created `SUPABASE_SECURITY_VERIFICATION.sql` + `SUPABASE_MIGRATION_GUIDE.md`.
- [x] **Phase 5:** Added `@grpc/grpc-js >= 1.14.7` override in `cloud-loop-app/package.json`; verified `npm audit` and `npm audit --omit=dev` both report `0 vulnerabilities`.
- [x] **Phase 6:** Upgraded `src/lib/security/rateLimit.ts` with `x-vercel-forwarded-for` trusted IP extraction and optional Upstash Redis REST (`checkRateLimitDistributed`) + in-memory fallback.
- [x] **Phase 7:** Added `sec-fetch-site` check in `verifyCsrfRequest` (`src/lib/auth/server.ts`) and rate limiting on `DELETE /api/auth/session`.
- [x] **Phase 8 & 9:** Removed unused wildcard domains (`*.firebaseio.com`, `*.supabase.co`) from CSP in `next.config.ts`, added `X-Robots-Tag: noindex, nofollow` on `/api/:path*`, and created `public/.well-known/security.txt`.
- [x] **Phase 10:** Implemented `readBoundedJson` (`415`, `413` streaming byte cap, `400` malformed JSON) across all JSON POST API routes and verified `31/31` HTTP/API security assertions.
- [x] **Phase 11:** Raised `.github/workflows/security.yml` audit threshold to `--audit-level=high` and added `node scripts/check_links.mjs`.
- [x] **Phase 12:** Clean `.next` rebuild passed; `STATIC_MAPS=0`, `STATIC_LEAKS=0`.

## Remaining Manual Actions (Owner Approval Required)
- [ ] Run `001_enable_rls_and_least_privilege.sql` and `SUPABASE_SECURITY_VERIFICATION.sql` in Supabase Dashboard.
- [ ] Complete credential rotation checklist (`CREDENTIAL_ROTATION_GUIDE.md`).
- [ ] Push to GitHub and deploy to Vercel (`PRODUCTION_DEPLOYMENT_CHECKLIST.md`).
- [ ] Enable Vercel Deployment Protection for preview branches; optionally configure Upstash Redis REST env vars for multi-instance rate limiting.
