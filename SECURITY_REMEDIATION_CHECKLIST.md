# Security Remediation Checklist

## Completed in Codebase
- [x] **No Secrets in Current `HEAD`**: Verified `317` tracked files via `scripts/secret-scan.mjs` (only public Firebase web client config in `.env.example`).
- [x] **Gitignore Hardened**: `.env*` (except `!.env.example`), `backups/`, `*service-account*.json`, `firebase-adminsdk-*.json`, `*.pem`, `*.db` excluded.
- [x] **Firebase Auth & Session Security**: Server-side ID token & session cookie verification (`firebase-admin`), HTTP-only `Secure` `SameSite=Lax` `__session` cookie, CSRF header + Origin validation, open-redirect guard (`getSafeRedirectUrl`).
- [x] **API Hardening**: IP rate limiting (`rateLimit.ts`), payload size limits, strict input/allowlist validation (`validation.ts`), and sanitized `500` error messages across all API routes.
- [x] **HTTP Security Headers & Source Maps**: `CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `poweredByHeader: false`, `productionBrowserSourceMaps: false`.
- [x] **Automated CI & Scanners**: Added `scripts/secret-scan.mjs`, `.gitleaks.toml`, `scripts/verify-auth-security.mjs`, and `.github/workflows/security.yml`.
- [x] **Supabase RLS Migration SQL Prepared**: `cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql`.
- [x] **Dependency Patching**: Upgraded `next` & `eslint-config-next` to `16.5.1` and ran `npm audit fix`.

## Manual Administrator Actions Required
- [ ] **Apply Supabase RLS Migration**: Run `cloud-loop-app/supabase/migrations/001_enable_rls_and_least_privilege.sql` in **Supabase Dashboard → SQL Editor** (non-destructive; preserves all existing rows).
- [ ] **Rotate Exposed / Shared Credentials**:
  - Rotate Firebase Admin service account private key in **Firebase Console → Project Settings → Service Accounts** and update `FIREBASE_PRIVATE_KEY` in Vercel.
  - Rotate/revoke any legacy Clerk (`sk_live_...`) or Nov 2026 Supabase keys if still active.
- [ ] **Enable GitHub Secret Scanning & Push Protection**: Enable in **GitHub Repository → Settings → Code security and analysis**.
- [ ] **Optional Git History Rewrite** (requires explicit approval): Run `git-filter-repo` to purge legacy commits `05fb872` / `c37d928` if full history scrubbing is desired.
