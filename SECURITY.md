# Security Policy

## Supported Versions
Only the `main` branch deployed to `https://gsf-radar.vercel.app` receives active security patches and updates.

## Reporting a Vulnerability
If you discover a security vulnerability, please report it responsibly to:
- **Email:** `Globalsocietyoffounders@gmail.com`

Please include steps to reproduce and affected endpoints or files. Do **not** publicly disclose unpatched issues or run destructive load tests against production infrastructure.

## Security Architecture Summary
- **Authentication:** Firebase Authentication (Google OAuth via `signInWithPopup` + `browserPopupRedirectResolver`), server-side ID token verification (`firebase-admin`), and HTTP-only `Secure` `SameSite=Lax` `__session` cookies with CSRF header & origin checks.
- **Database Access Control:** Supabase PostgreSQL accessed strictly from Next.js server routes using `SUPABASE_SERVICE_ROLE_KEY` scoped by server-verified Firebase `user.uid` (`001_enable_rls_and_least_privilege.sql`).
- **Secret Handling:** Zero private keys, service account JSONs, or `.env*` secrets are committed to Git. All secrets are managed via Vercel Environment Variables.
