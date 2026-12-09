import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";
import { readBoundedJson } from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const OPPORTUNITY_ID = "google-gemini-side-quest-irl";
const REDIS_COUNT_KEY = "gsf:sidequest:applied_count";

let memoryAppliedDelta = 0;

async function readRedisCount(): Promise<number | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) return null;

  try {
    const res = await fetch(`${restUrl.replace(/\/$/, "")}/get/${REDIS_COUNT_KEY}`, {
      headers: { Authorization: `Bearer ${restToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | number | null };
    const parsed = Number(json?.result ?? 0);
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
  } catch {
    return null;
  }
}

async function updateRedisCount(delta: number): Promise<number | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) return null;

  try {
    const cmd = delta >= 0 ? "INCR" : "DECR";
    const res = await fetch(`${restUrl.replace(/\/$/, "")}/${cmd}/${REDIS_COUNT_KEY}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${restToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: number };
    const val = Math.max(0, Number(json?.result ?? 0));
    return Number.isFinite(val) ? val : 0;
  } catch {
    return null;
  }
}

async function getSupabaseAppliedCount(): Promise<number> {
  if (!supabaseAdmin) return 0;
  try {
    const { count } = await supabaseAdmin
      .from("tracked_opportunities")
      .select("opportunity_id", { count: "exact", head: true })
      .eq("opportunity_id", OPPORTUNITY_ID)
      .eq("status", "Applied");
    return typeof count === "number" && Number.isFinite(count) ? count : 0;
  } catch {
    return 0;
  }
}

export async function GET() {
  const [redisCount, dbCount] = await Promise.all([readRedisCount(), getSupabaseAppliedCount()]);
  const count = Math.max(0, (redisCount ?? memoryAppliedDelta) + dbCount);

  return NextResponse.json(
    { appliedCount: count },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = await checkRateLimitDistributed(`sidequest-applied:${ip}`, {
    maxRequests: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const parsed = await readBoundedJson(req, 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  if (typeof parsed.data.applied !== "boolean") {
    return NextResponse.json({ error: "Invalid applied flag." }, { status: 400 });
  }

  const delta = parsed.data.applied ? 1 : -1;
  const redisNext = await updateRedisCount(delta);
  if (redisNext === null) {
    memoryAppliedDelta = Math.max(0, memoryAppliedDelta + delta);
  }

  const dbCount = await getSupabaseAppliedCount();
  const appliedCount = Math.max(0, (redisNext ?? memoryAppliedDelta) + dbCount);

  return NextResponse.json(
    { applied: parsed.data.applied, appliedCount },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}
