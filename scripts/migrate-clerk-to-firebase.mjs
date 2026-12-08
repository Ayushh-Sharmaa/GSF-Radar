#!/usr/bin/env node
/**
 * Idempotent Clerk -> Firebase Authentication User Migration Script
 *
 * Preserves:
 *  - Clerk user IDs (`user_...`) as Firebase `uid` so Supabase `tracked_opportunities.user_id` stays intact
 *  - Verified Google OAuth provider identifiers (`google.com`)
 *  - Display names, profile photos, verified email status, and `public_metadata.role` custom claims
 *
 * Usage:
 *  node scripts/migrate-clerk-to-firebase.mjs --dry-run
 *  node scripts/migrate-clerk-to-firebase.mjs --input backups/clerk-export.json --dry-run
 *  node scripts/migrate-clerk-to-firebase.mjs --execute
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");
const appDir = path.join(repoRoot, "cloud-loop-app");
const require = createRequire(path.join(appDir, "package.json"));

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const args = process.argv.slice(2);
const isExecute = args.includes("--execute");
const isDryRun = !isExecute;
const inputFlagIndex = args.indexOf("--input");
const inputPath = inputFlagIndex !== -1 ? args[inputFlagIndex + 1] : null;

async function fetchClerkUsersFromApi(secretKey) {
  const users = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const res = await fetch(`https://api.clerk.com/v1/users?limit=${limit}&offset=${offset}`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Clerk API error (${res.status}): ${text}`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    users.push(...batch);
    if (batch.length < limit) break;
    offset += limit;
  }

  return users;
}

function getPrimaryVerifiedEmail(clerkUser) {
  const emails = Array.isArray(clerkUser.email_addresses) ? clerkUser.email_addresses : [];
  const primary = emails.find((e) => e.id === clerkUser.primary_email_address_id) || emails[0];
  if (!primary?.email_address) {
    return { email: null, verified: false };
  }
  return {
    email: String(primary.email_address).trim().toLowerCase(),
    verified: primary.verification?.status === "verified",
  };
}

function getVerifiedGoogleProvider(clerkUser, fallbackEmail, displayName, photoURL) {
  const externals = Array.isArray(clerkUser.external_accounts) ? clerkUser.external_accounts : [];
  const google = externals.find(
    (acc) =>
      (acc.provider === "oauth_google" || acc.provider === "google") &&
      acc.verification?.status === "verified" &&
      (acc.provider_user_id || acc.external_id)
  );
  if (!google) return null;

  return {
    uid: String(google.provider_user_id || google.external_id),
    providerId: "google.com",
    email: google.email_address ? String(google.email_address).trim().toLowerCase() : fallbackEmail,
    displayName: displayName || undefined,
    photoURL: google.avatar_url || photoURL || undefined,
  };
}

function getFirebaseAdminAuth() {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({
          credential: cert({ projectId, clientEmail, privateKey }),
        });

  return getAuth(app);
}

async function main() {
  console.log(`\n🔐 GSF RADAR — Clerk to Firebase Migration (${isDryRun ? "DRY RUN" : "EXECUTE MODE"})\n`);

  let clerkUsers = [];
  if (inputPath) {
    const resolved = path.resolve(process.cwd(), inputPath);
    clerkUsers = JSON.parse(fs.readFileSync(resolved, "utf-8"));
    console.log(`Loaded ${clerkUsers.length} users from ${resolved}`);
  } else {
    const clerkSecret = process.env.CLERK_SECRET_KEY;
    if (!clerkSecret) {
      console.error("❌ Missing CLERK_SECRET_KEY or --input <clerk-export.json>. Aborting without changes.");
      process.exit(1);
    }
    clerkUsers = await fetchClerkUsersFromApi(clerkSecret);
    console.log(`Fetched ${clerkUsers.length} users from Clerk Backend API.`);
  }

  const backupsDir = path.join(repoRoot, "backups");
  fs.mkdirSync(backupsDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(backupsDir, `clerk-users-backup-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(clerkUsers, null, 2), "utf-8");
  console.log(`💾 Backup saved: ${backupFile}`);

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth && !isDryRun) {
    console.error("❌ Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY for --execute.");
    process.exit(1);
  }

  const report = {
    mode: isDryRun ? "dry-run" : "execute",
    timestamp: new Date().toISOString(),
    totalClerkUsers: clerkUsers.length,
    preparedForImport: 0,
    importedSuccess: 0,
    skippedExisting: [],
    conflicts: [],
    unverifiedEmails: [],
    passwordUsersForReset: [],
    failures: [],
  };

  const importRecords = [];

  for (const cu of clerkUsers) {
    const uid = String(cu.id || "").trim();
    if (!uid) {
      report.failures.push({ id: null, reason: "Missing Clerk user ID" });
      continue;
    }

    const { email, verified } = getPrimaryVerifiedEmail(cu);
    if (!email || !verified) {
      report.unverifiedEmails.push({
        uid,
        email,
        reason: "Skipped unverified or missing primary email to prevent unsafe account merging.",
      });
      continue;
    }

    const displayName = [cu.first_name, cu.last_name].filter(Boolean).join(" ").trim() || undefined;
    const photoURL = cu.image_url || cu.profile_image_url || undefined;
    const googleProvider = getVerifiedGoogleProvider(cu, email, displayName, photoURL);
    const role = typeof cu.public_metadata?.role === "string" ? cu.public_metadata.role : "student";

    if (cu.password_enabled && !googleProvider) {
      report.passwordUsersForReset.push({
        uid,
        email,
        note: "Password-only Clerk account; user should sign in with Google or receive a password reset link.",
      });
    }

    if (adminAuth) {
      try {
        const existingByUid = await adminAuth.getUser(uid);
        if (existingByUid) {
          report.skippedExisting.push({ uid, email });
          continue;
        }
      } catch (err) {
        if (err?.code !== "auth/user-not-found") {
          report.failures.push({ uid, email, reason: err?.message || "Lookup error" });
          continue;
        }
      }

      try {
        const existingByEmail = await adminAuth.getUserByEmail(email);
        if (existingByEmail && existingByEmail.uid !== uid) {
          report.conflicts.push({
            clerkUid: uid,
            firebaseUid: existingByEmail.uid,
            email,
            reason: "Email already exists in Firebase under a different UID. Manual review required.",
          });
          continue;
        }
      } catch (err) {
        if (err?.code !== "auth/user-not-found") {
          report.failures.push({ uid, email, reason: err?.message || "Email conflict check failed" });
          continue;
        }
      }
    }

    const record = {
      uid,
      email,
      emailVerified: true,
      displayName,
      photoURL,
      disabled: Boolean(cu.banned || cu.locked),
      customClaims: { role },
      ...(googleProvider ? { providerData: [googleProvider] } : {}),
    };

    importRecords.push(record);
  }

  report.preparedForImport = importRecords.length;

  if (!isDryRun && adminAuth && importRecords.length > 0) {
    for (let i = 0; i < importRecords.length; i += 1000) {
      const chunk = importRecords.slice(i, i + 1000);
      const res = await adminAuth.importUsers(chunk);
      report.importedSuccess += res.successCount;
      for (const err of res.errors) {
        const failedRec = chunk[err.index];
        report.failures.push({
          uid: failedRec?.uid,
          email: failedRec?.email,
          reason: err.error?.message || "importUsers failure",
        });
      }
    }
  }

  const reportFile = path.join(backupsDir, `migration-report-${stamp}.json`);
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), "utf-8");

  console.log("\n📊 Migration Summary:");
  console.log(`   Total Clerk users:         ${report.totalClerkUsers}`);
  console.log(`   Ready to import:           ${report.preparedForImport}`);
  console.log(`   Imported successfully:     ${report.importedSuccess}`);
  console.log(`   Skipped (already exists):  ${report.skippedExisting.length}`);
  console.log(`   Conflicts (different UID): ${report.conflicts.length}`);
  console.log(`   Unverified emails skipped: ${report.unverifiedEmails.length}`);
  console.log(`   Password-only flagged:     ${report.passwordUsersForReset.length}`);
  console.log(`   Failures:                  ${report.failures.length}`);
  console.log(`\n📄 Report written: ${reportFile}\n`);
}

main().catch((err) => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});
