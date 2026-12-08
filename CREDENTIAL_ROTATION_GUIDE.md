# GSF Radar — Credential Rotation Inventory & Git History Cleanup Guide

> **Note:** No raw secret values are included in this document.

## 1. Credential Rotation Inventory

| Provider | Credential Type | Historical / Current Location | Status | Rotation Instructions |
|---|---|---|---|---|
| **Clerk (Legacy)** | Keyless Dev Keys (`pk_test_...`, `sk_test_...`) | Commits `1f0d7f4`, `7a02d35` (`.clerk/.tmp/keyless.json` — deleted in `7a02d35`) | Migrated off Clerk | Delete legacy Clerk dev/prod apps in Clerk Dashboard if no longer used. |
| **Firebase Admin** | Service Account Private Key (`FIREBASE_PRIVATE_KEY`) | Never committed to Git; configured in Vercel Env Vars | Active | **Recommended:** Firebase Console -> Project Settings -> Service Accounts -> Generate new private key -> update `FIREBASE_PRIVATE_KEY` in Vercel -> revoke old key in Google Cloud IAM. |
| **Supabase** | `SUPABASE_SERVICE_ROLE_KEY` / Secret Key | Never committed to Git (historical `.env.example` had only truncated 36-char JWT header `eyJhbGciOiJI...VCJ9`) | Active | Optional precautionary rotation: Supabase Dashboard -> Settings -> API -> regenerate/rotate secret key and update Vercel Env Vars. |
| **Google Apps Script** | Webhook URL (`MY_2027_SHEETS_WEBHOOK_URL`, `GOOGLE_SHEETS_WEBHOOK_URL`) | Server-only Vercel Env Vars (`0` tracked commits) | Active | If shared in chat logs or externally, create a new Apps Script deployment and archive the old deployment, then update Vercel Env Vars. |
| **Firebase Web SDK** | `NEXT_PUBLIC_FIREBASE_API_KEY` | Intentionally public client config (removed from `.env.example`) | Active (Public) | Restrict key in Google Cloud Console -> Credentials -> API restrictions (Identity Toolkit API, Token Service API) & HTTP referrers (`https://gsf-radar.vercel.app/*`). |

## 2. Optional Git History Cleanup Procedure (Requires Explicit Owner Approval)
If you want to scrub `.clerk/.tmp/keyless.json` and historical `.env.example` revisions from Git history:
1. Ensure all collaborators have no unmerged local branches.
2. Create a fresh backup mirror clone:
   `git clone --mirror <repo-url> cloud-loop-backup.git`
3. Run `git-filter-repo` on a fresh clone:
   `git filter-repo --invert-paths --path .clerk/.tmp/keyless.json`
4. Coordinate with any collaborators and force-push (`git push --force --all && git push --force --tags`).
