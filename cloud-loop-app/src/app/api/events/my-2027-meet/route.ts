import { NextResponse } from "next/server";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Sunday, 13 December 2026 at 3:00 PM IST (UTC+05:30)
const UNLOCK_AT_ISO = "2026-12-13T15:00:00+05:30";
const UNLOCK_AT_MS = Date.parse(UNLOCK_AT_ISO);

// Server-only fallback (never bundled into client JS)
const FALLBACK_MEET_B64 = "aHR0cHM6Ly9tZWV0Lmdvb2dsZS5jb20vdHBuLW9rYWYtb2Jj";

function resolveMeetUrl(): string {
  const fromEnv = (process.env.MY_2027_MEET_URL ?? "").trim();
  if (fromEnv) return fromEnv;
  return Buffer.from(FALLBACK_MEET_B64, "base64").toString("utf8");
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const limit = await checkRateLimitDistributed(`my2027-meet:${ip}`, {
    maxRequests: 120,
    windowMs: 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  }

  const nowMs = Date.now();
  const remainingMs = Math.max(0, UNLOCK_AT_MS - nowMs);
  const unlocked = nowMs >= UNLOCK_AT_MS;

  return NextResponse.json(
    {
      unlocked,
      unlockAt: UNLOCK_AT_ISO,
      serverNow: new Date(nowMs).toISOString(),
      remainingMs,
      ...(unlocked ? { meetUrl: resolveMeetUrl() } : {}),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
      },
    }
  );
}
