#!/usr/bin/env node
/**
 * Repository Secret & Entropy Scanner for GSF Radar
 * Scans tracked files (and optionally Git history with --history) for hardcoded secrets,
 * multiline PEM keys, concatenated tokens, base64-encoded secrets, JWTs (with role classification),
 * JSON-embedded credentials, fallback secrets, high-entropy strings, and tracked .env files.
 * Never prints complete secret values (always redacted).
 */

import fs from "node:fs";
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
  for (const ch of str) counts.set(ch, (counts.get(ch) || 0) + 1);
  let entropy = 0;
  for (const count of counts.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function isPlaceholder(value) {
  return /your_|your-|<your|placeholder|dummy|example|000000|XXXX/i.test(value);
}

function classifyJwt(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    if (payload.role === "service_role") return { severity: "CRITICAL", label: "Supabase service_role JWT" };
    if (payload.role === "anon") return { severity: "LOW_PUBLIC_CLIENT_KEY", label: "Supabase anon JWT" };
    return { severity: "HIGH", label: `JWT (${payload.iss || "unknown"})` };
  } catch {
    return { severity: "HIGH", label: "JWT Token" };
  }
}

const PATTERNS = [
  { name: "Multiline/PEM Private Key", severity: "CRITICAL", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]{0,4000}?-----END [A-Z ]*PRIVATE KEY-----/g },
  { name: "AWS Access Key", severity: "CRITICAL", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "GitHub Token", severity: "CRITICAL", re: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g },
  { name: "Supabase Secret Key", severity: "CRITICAL", re: /\bsb_secret_[A-Za-z0-9_-]{20,}\b/g },
  { name: "OpenAI API Key", severity: "CRITICAL", re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/g },
  { name: "Database Connection URI", severity: "CRITICAL", re: /postgres(?:ql)?:\/\/[^:\s"']+?:[^@\s"']{6,}@[^\s"']+/gi },
  { name: "Google API Key", severity: "HIGH", re: /\bAIza[0-9A-Za-z\-_]{35}\b/g },
  { name: "Clerk Secret/Publishable Key", severity: "HIGH", re: /\b(?:sk|pk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g },
  { name: "JWT Token", severity: "HIGH", re: /\beyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g },
  { name: "Google Apps Script Exec URL", severity: "MEDIUM", re: /https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9\-_]{20,}\/exec/g },
  {
    name: "Hardcoded or Fallback Secret Assignment",
    severity: "HIGH",
    re: /(?:SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|CLERK_SECRET_KEY|FIREBASE_PRIVATE_KEY|JWT_SECRET|DATABASE_URL|SMTP_PASS|WEBHOOK_SECRET)\s*(?::|=|\?\?|\|\|)\s*["']([^"'\n]{12,})["']/gi,
  },
];

const IGNORE_FILES = new Set([
  "scripts/secret-scan.mjs",
  "scripts/verify-auth-security.mjs",
  "package-lock.json",
  "cloud-loop-app/package-lock.json",
]);

function scanText(file, rawText, findings) {
  // Normalize JS/TS string concatenation like "AIza..." + "..."
  const normalized = rawText.replace(/["']\s*\+\s*["']/g, "");

  for (const p of PATTERNS) {
    const matches = normalized.match(p.re);
    if (!matches) continue;
    for (const m of matches) {
      if (isPlaceholder(m)) continue;
      if (p.name === "JWT Token") {
        const cls = classifyJwt(m);
        findings.push({ file, severity: cls.severity, type: cls.label, sample: redact(m) });
      } else {
        findings.push({ file, severity: p.severity, type: p.name, sample: redact(m) });
      }
    }
  }

  // Decode base64 literals (>= 48 chars) and inspect decoded content for hidden secrets
  const b64Matches = normalized.matchAll(/["']([A-Za-z0-9+/]{48,}={0,2})["']/g);
  for (const m of b64Matches) {
    try {
      const decoded = Buffer.from(m[1], "base64").toString("utf8");
      if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|AIza[0-9A-Za-z\-_]{35}|sk_live_|sb_secret_/i.test(decoded) && !isPlaceholder(decoded)) {
        findings.push({ file, severity: "CRITICAL", type: "Base64-Encoded Secret", sample: redact(m[1]) });
      }
    } catch {}
  }

  // Entropy check on quoted values (including JSON values on secret-like keys)
  const isJson = file.endsWith(".json");
  if (!file.endsWith(".md")) {
    const tokenMatches = normalized.matchAll(/(?:(["'][^"'\n]{1,40}["'])\s*:\s*)?["']([A-Za-z0-9+/=_-]{36,})["']/g);
    for (const m of tokenMatches) {
      const jsonKey = m[1] || "";
      const candidate = m[2];
      if (isPlaceholder(candidate) || candidate.startsWith("http") || (candidate.includes("/") && candidate.includes(" "))) continue;
      if (isJson && !/(key|secret|token|password|credential|private|auth)/i.test(jsonKey)) continue;
      const ent = shannonEntropy(candidate);
      if (ent >= 4.7) {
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
  if (/(^|\/)\.env($|\.)/i.test(file) && !file.endsWith(".env.example")) {
    findings.push({ file, severity: "CRITICAL", type: "Tracked .env file", sample: file });
  }
  scanText(file, content, findings);
}

console.log(`Scanned ${trackedFiles.length} git-tracked files.`);
console.log("TRACKED_FINDINGS:", JSON.stringify(findings, null, 2));

if (includeHistory) {
  const histPriv = execSync('git log --all -S "BEGIN PRIVATE KEY" --oneline', { encoding: "utf8" }).trim();
  const histJwt = execSync('git log --all -S "eyJhbGciOi" --oneline', { encoding: "utf8" }).trim();
  const histClerkSk = execSync('git log --all -S "sk_live_" --oneline', { encoding: "utf8" }).trim();
  const histEnvFiles = execSync('git log --all --stat -- "*.env*" "*serviceAccount*" "*service-account*" "*keyless.json" --oneline', {
    encoding: "utf8",
  }).trim();

  console.log("\nGIT_HISTORY_AUDIT:");
  console.log("  BEGIN PRIVATE KEY:", histPriv || "NONE");
  console.log("  JWT (eyJhbGciOi):", histJwt || "NONE");
  console.log("  Clerk sk_live_:", histClerkSk || "NONE");
  console.log("  Tracked .env/service-account/keyless history:\n", histEnvFiles || "  NONE");
}

const blocking = findings.filter((f) => f.severity === "CRITICAL" || f.severity === "HIGH");
if (failOnFindings && blocking.length > 0) {
  process.exit(1);
}
