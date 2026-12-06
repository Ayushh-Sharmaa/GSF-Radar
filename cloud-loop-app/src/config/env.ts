/**
 * @file env.ts
 * @description Centralised, typed environment variable access.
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

/** Clerk auth settings */
export const clerkConfig = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
  secretKey: process.env.CLERK_SECRET_KEY ?? "",
};

/** App-level settings */
export const appConfig = {
  baseUrl: process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_BASE_URL ?? "https://cloud-loop.vercel.app",
  nodeEnv: process.env.NODE_ENV ?? "development",
  isDev: process.env.NODE_ENV === "development",
  isProd: process.env.NODE_ENV === "production",
};

/** Google Sheets Apps Script webhook for subscriber collection */
export const googleSheetsConfig = {
  webhookUrl: process.env.GOOGLE_SHEETS_WEBHOOK_URL ?? "",
};
