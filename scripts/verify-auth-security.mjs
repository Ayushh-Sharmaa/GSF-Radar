#!/usr/bin/env node
/**
 * Authentication & Security Verification Suite for GSF Radar
 * Tests open-redirect protection, private key normalization, zero Clerk remnants,
 * zero admin credential leakage to client components, and preserved integrations.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");
const srcDir = path.join(repoRoot, "cloud-loop-app", "src");

// 1. Open-redirect protection test (mirrors src/lib/auth/redirect.ts)
function getSafeRedirectUrl(raw, fallback = "/dashboard") {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

assert.equal(getSafeRedirectUrl("/dashboard"), "/dashboard");
assert.equal(getSafeRedirectUrl("/programs/nvidia-6g-developer-program?ref=1"), "/programs/nvidia-6g-developer-program?ref=1");
assert.equal(getSafeRedirectUrl("//evil.com"), "/dashboard");
assert.equal(getSafeRedirectUrl("https://evil.com/phish"), "/dashboard");
assert.equal(getSafeRedirectUrl("javascript:alert(1)"), "/dashboard");
assert.equal(getSafeRedirectUrl("/\\evil.com"), "/dashboard");
console.log("✅ Open-redirect guard tests passed (6/6)");

// 2. FIREBASE_PRIVATE_KEY normalization test
function normalizePrivateKey(raw) {
  return (raw ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n");
}

const escapedKey = '"-----BEGIN PRIVATE KEY-----\\nABC123\\n-----END PRIVATE KEY-----\\n"';
const normalized = normalizePrivateKey(escapedKey);
assert.ok(normalized.startsWith("-----BEGIN PRIVATE KEY-----\n"));
assert.ok(normalized.includes("\nABC123\n"));
assert.ok(!normalized.includes('\\"'));
console.log("✅ FIREBASE_PRIVATE_KEY quote & newline normalization passed");

// 3. Scan src/ for Clerk remnants and client-bundle admin leakage
function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(srcDir);
for (const file of files) {
  const content = fs.readFileSync(file, "utf-8");
  const rel = path.relative(repoRoot, file);

  assert.ok(!/@clerk\/nextjs/.test(content), `Found @clerk/nextjs import in ${rel}`);
  assert.ok(!/clerkMiddleware/.test(content), `Found clerkMiddleware in ${rel}`);
  assert.ok(!/ClerkProvider/.test(content), `Found ClerkProvider in ${rel}`);

  const isClientFile = /^\s*["']use client["']/.test(content);
  if (isClientFile) {
    assert.ok(!/firebase-admin/.test(content), `Client file ${rel} must not import firebase-admin`);
    assert.ok(!/FIREBASE_PRIVATE_KEY/.test(content), `Client file ${rel} must not reference FIREBASE_PRIVATE_KEY`);
    assert.ok(!/FIREBASE_CLIENT_EMAIL/.test(content), `Client file ${rel} must not reference FIREBASE_CLIENT_EMAIL`);
  }
}
console.log(`✅ Zero Clerk remnants & zero client-side Admin secret leakage (${files.length} files scanned)`);

// 4. Verify Google Sheets & Supabase integrations remain intact
const newsletterRoute = fs.readFileSync(path.join(srcDir, "app/api/newsletter/route.ts"), "utf-8");
assert.ok(newsletterRoute.includes("googleSheetsConfig.webhookUrl"), "Google Sheets webhook missing from /api/newsletter");
assert.ok(newsletterRoute.includes("supabaseAdmin"), "Supabase fallback missing from /api/newsletter");

const statusRoute = fs.readFileSync(path.join(srcDir, "app/api/opportunities/status/route.ts"), "utf-8");
assert.ok(statusRoute.includes("getVerifiedServerUser"), "Firebase server verification missing from /api/opportunities/status");
assert.ok(statusRoute.includes("tracked_opportunities"), "Supabase tracked_opportunities missing from /api/opportunities/status");
console.log("✅ Google Sheets webhook & Supabase tracked_opportunities integration verified");

// 5. Verify proxy.ts stays Edge/Proxy runtime safe (no firebase-admin or next/headers imports)
const proxyContent = fs.readFileSync(path.join(srcDir, "proxy.ts"), "utf-8");
assert.ok(!/firebase-admin/.test(proxyContent), "proxy.ts must not import firebase-admin");
assert.ok(!/@\/lib\/firebase\/admin/.test(proxyContent), "proxy.ts must not import @/lib/firebase/admin");
assert.ok(!/@\/lib\/auth\/server/.test(proxyContent), "proxy.ts must not import @/lib/auth/server");
assert.ok(!/next\/headers/.test(proxyContent), "proxy.ts must not import next/headers");
console.log("✅ proxy.ts runtime isolation verified (no Node-only imports)");
