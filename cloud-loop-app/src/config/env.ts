import "server-only";

/**
 * @file env.ts
 * @description Centralised, typed server-only environment variable access.
 */

/** Supabase connection settings */
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  serviceKey:
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_KEY ??
    "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
};

export { firebaseClientConfig } from "./env.client";

/** Firebase Admin SDK server-only configuration */
export const firebaseAdminConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? "",
  privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n"),
};

/** App-level settings */
export const appConfig = {
  baseUrl: process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_BASE_URL ?? "https://cloud-loop.vercel.app",
  nodeEnv: process.env.NODE_ENV ?? "development",
  isDev: process.env.NODE_ENV === "development",
  isProd: process.env.NODE_ENV === "production",
};

/** Google Sheets Apps Script webhook for subscriber, event registration & insider upvote collection */
export const googleSheetsConfig = {
  webhookUrl: (process.env.GOOGLE_SHEETS_WEBHOOK_URL ?? "").trim(),
  my2027WebhookUrl: (process.env.MY_2027_SHEETS_WEBHOOK_URL ?? "").trim(),
  insiderUpvotesWebhookUrl: (process.env.INSIDER_UPVOTES_SHEETS_WEBHOOK_URL ?? "").trim(),
};

/**
 * Validates required environment variables on the server without logging secret values.
 */
export function validateServerEnv(): { ok: boolean; missing: string[] } {
  const required = [
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
    "FIREBASE_PROJECT_ID",
    "FIREBASE_CLIENT_EMAIL",
    "FIREBASE_PRIVATE_KEY",
  ];
  const missing = required.filter((key) => !(process.env[key] && process.env[key]!.trim()));
  return { ok: missing.length === 0, missing };
}
