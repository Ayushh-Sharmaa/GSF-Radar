import { NextResponse } from "next/server";
import { insiderThreads } from "@/features/insider/data/threads";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";
import { readBoundedJson } from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const VALID_SLUGS = new Set(insiderThreads.map((t) => t.slug));
const REDIS_HASH_KEY = "gsf:insider:upvotes:v1";

const memoryCounts = new Map<string, number>();

async function readAllRedisCounts(): Promise<Record<string, number> | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) return null;

  try {
    const res = await fetch(`${restUrl.replace(/\/$/, "")}/hgetall/${REDIS_HASH_KEY}`, {
      headers: { Authorization: `Bearer ${restToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string[] | Record<string, string> | null };
    const raw = json?.result;
    const counts: Record<string, number> = {};
    if (Array.isArray(raw)) {
      for (let i = 0; i < raw.length - 1; i += 2) {
        const slug = String(raw[i]);
        const val = Math.max(0, Number.parseInt(String(raw[i + 1]), 10) || 0);
        if (VALID_SLUGS.has(slug)) counts[slug] = val;
      }
    } else if (raw && typeof raw === "object") {
      for (const [slug, v] of Object.entries(raw)) {
        if (VALID_SLUGS.has(slug)) {
          counts[slug] = Math.max(0, Number.parseInt(String(v), 10) || 0);
        }
      }
    }
    return counts;
  } catch {
    return null;
  }
}

async function incrementRedisCount(slug: string, delta: 1 | -1): Promise<number | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) return null;

  try {
    const res = await fetch(`${restUrl.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([["HINCRBY", REDIS_HASH_KEY, slug, delta]]),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Array<{ result?: number }>;
    const next = Math.max(0, Number(json?.[0]?.result ?? 0) || 0);
    if (next === 0 && delta === -1) {
      await fetch(`${restUrl.replace(/\/$/, "")}/hset/${REDIS_HASH_KEY}/${encodeURIComponent(slug)}/0`, {
        method: "POST",
        headers: { Authorization: `Bearer ${restToken}` },
        cache: "no-store",
      }).catch(() => undefined);
    }
    return next;
  } catch {
    return null;
  }
}

function getMemoryCountsObject(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const slug of VALID_SLUGS) {
    out[slug] = memoryCounts.get(slug) ?? 0;
  }
  return out;
}

export async function GET() {
  const redisCounts = await readAllRedisCounts();
  const counts = redisCounts ?? getMemoryCountsObject();
  return NextResponse.json(
    { counts },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = await checkRateLimitDistributed(`insider-upvote:${ip}`, {
    maxRequests: 60,
    windowMs: 5 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many upvote requests. Please slow down." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const parsed = await readBoundedJson(req, 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const slug = typeof parsed.data.slug === "string" ? parsed.data.slug.trim() : "";
  const delta = parsed.data.delta;

  if (!VALID_SLUGS.has(slug)) {
    return NextResponse.json({ error: "Invalid thread slug." }, { status: 400 });
  }
  if (delta !== 1 && delta !== -1) {
    return NextResponse.json({ error: "Invalid delta (must be 1 or -1)." }, { status: 400 });
  }

  const redisNext = await incrementRedisCount(slug, delta);
  if (redisNext === null) {
    const current = memoryCounts.get(slug) ?? 0;
    memoryCounts.set(slug, Math.max(0, current + delta));
  }

  const counts = (await readAllRedisCounts()) ?? getMemoryCountsObject();
  const count = redisNext ?? (memoryCounts.get(slug) ?? 0);

  return NextResponse.json(
    { slug, count, counts },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}
