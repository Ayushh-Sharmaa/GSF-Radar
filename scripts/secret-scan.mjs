#!/usr/bin/env node
/**
 * Repository Secret & Entropy Scanner for GSF Radar
 * Scans tracked files (and optionally Git history with --history) for hardcoded secrets,
 * API keys, private keys, JWTs, high-entropy strings, and tracked .env files.
 * Never prints complete secret values (always redacted).
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const includeHistory = process.argv.includes("--history");
const failOnFindings = process.argv.includes("--strict");

function redact(value) {
  if (!value || value.length < 10) return "[REDACTED]";
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function shannonEntropy(str) {
  const len = str.length;
  if (!len) return 0;
  const counts = new Map();
  for (const ch of str) {
    counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

const PATTERNS = [
  { name: "Private Key PEM", severity: "CRITICAL", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: "AWS Access Key", severity: "CRITICAL", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "GitHub Token", severity: "CRITICAL", re: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g },
  { name: "Google API Key", severity: "INFO_PUBLIC_FIREBASE_CHECK", re: /\bAIza[0-9A-Za-z\-_]{35}\b/g },
  { name: "Clerk Secret/Publishable Key", severity: "HIGH", re: /\b(?:sk|pk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g },
  { name: "Supabase / JWT Token", severity: "HIGH", re: /\beyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g },
  { name: "Google Apps Script Exec URL", severity: "MEDIUM", re: /https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9\-_]{20,}\/exec/g },
  {
    name: "Hardcoded Secret Assignment",
    severity: "HIGH",
    re: /(?:SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|CLERK_SECRET_KEY|FIREBASE_PRIVATE_KEY|JWT_SECRET|DATABASE_URL|SMTP_PASS|WEBHOOK_SECRET)\s*[:=]\s*["']([^"'\n]{12,})["']/gi,
  },
];

const IGNORE_FILES = new Set([
  "scripts/secret-scan.mjs",
  "scripts/verify-auth-security.mjs",
  "package-lock.json",
  "cloud-loop-app/package-lock.json",
]);

const trackedFiles = execSync("git ls-files", { encoding: "utf8" })
  .trim()
  .split(/\r?\n/)
  .filter(Boolean);

const findings = [];

for (const file of trackedFiles) {
  if (IGNORE_FILES.has(file)) continue;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) continue;
  if (/\.(png|jpe?g|webp|gif|ico|woff2?|ttf|eot|pdf|svg)$/i.test(file)) continue;

  const content = fs.readFileSync(file, "utf8");

  // Flag any tracked .env file other than .env.example
  if (/(^|\/)\.env($|\.)/i.test(file) && !file.endsWith(".env.example")) {
    findings.push({
      file,
      severity: "CRITICAL",
      type: "Tracked .env file",
      sample: file,
    });
  }

  for (const p of PATTERNS) {
    const matches = content.match(p.re);
    if (!matches) continue;
    for (const m of matches) {
      if (m.includes("your_") || m.includes("<your-") || m.includes("placeholder")) continue;
      // Google Firebase Web API keys (NEXT_PUBLIC_FIREBASE_API_KEY) are intentionally public in .env.example / docs
      const isPublicFirebaseExample =
        p.name === "Google API Key" && file.endsWith(".env.example");
      findings.push({
        file,
        severity: isPublicFirebaseExample ? "LOW_PUBLIC_CLIENT_KEY" : p.severity,
        type: p.name,
        sample: redact(m),
      });
    }
  }

  // Entropy check on quoted high-entropy tokens inside non-JSON-seed code
  if (!file.endsWith(".json") && !file.endsWith(".md")) {
    const tokenMatches = content.matchAll(/["']([A-Za-z0-9+/=_-]{36,})["']/g);
    for (const m of tokenMatches) {
      const candidate = m[1];
      if (candidate.startsWith("http") || candidate.includes("/") && candidate.includes(" ")) continue;
      const ent = shannonEntropy(candidate);
      if (ent >= 4.7 && !candidate.startsWith("AIza")) {
        findings.push({
          file,
          severity: "MEDIUM",
          type: `High-entropy string (${ent.toFixed(2)} bits)`,
          sample: redact(candidate),
        });
      }
    }
  }
}

console.log(`Scanned ${trackedFiles.length} git-tracked files.`);
console.log("TRACKED_FINDINGS:", JSON.stringify(findings, null, 2));

if (includeHistory) {
  const histPriv = execSync('git log --all -S "BEGIN PRIVATE KEY" --oneline', { encoding: "utf8" }).trim();
  const histJwt = execSync('git log --all -S "eyJhbGciOi" --oneline', { encoding: "utf8" }).trim();
  const histClerkSk = execSync('git log --all -S "sk_live_" --oneline', { encoding: "utf8" }).trim();
  const histEnvFiles = execSync('git log --all --stat -- "*.env*" "*serviceAccount*" "*service-account*" --oneline', {
    encoding: "utf8",
  }).trim();

  console.log("\nGIT_HISTORY_AUDIT:");
  console.log("  BEGIN PRIVATE KEY:", histPriv || "NONE");
  console.log("  JWT (eyJhbGciOi):", histJwt || "NONE");
  console.log("  Clerk sk_live_:", histClerkSk || "NONE");
  console.log("  Tracked .env/service-account history:\n", histEnvFiles || "  NONE");
}

const blocking = findings.filter((f) => f.severity === "CRITICAL" || f.severity === "HIGH");
if (failOnFindings && blocking.length > 0) {
  process.exit(1);
}
