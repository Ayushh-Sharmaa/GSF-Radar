/**
 * Rate limiter for Next.js API routes.
 * - Uses trusted edge headers (`x-vercel-forwarded-for`, `x-real-ip`) before `x-forwarded-for`.
 * - Supports distributed sliding-window counters via Upstash Redis / Vercel KV REST when
 *   `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured, with automatic
 *   in-memory fallback for local/single-instance execution.
 */

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

function pruneExpired(now: number) {
  if (buckets.size < 2000) return;
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function getClientIp(req: Request): string {
  // Vercel sets x-vercel-forwarded-for at the edge (not client-spoofable).
  const vercelIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

export function checkRateLimit(
  key: string,
  { maxRequests, windowMs }: { maxRequests: number; windowMs: number }
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  pruneExpired(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function checkRateLimitDistributed(
  key: string,
  opts: { maxRequests: number; windowMs: number }
): Promise<{ allowed: boolean; retryAfterSeconds: number; backend: "redis" | "memory" }> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (restUrl && restToken) {
    try {
      const windowBucket = Math.floor(Date.now() / opts.windowMs);
      const redisKey = `ratelimit:${key}:${windowBucket}`;
      const ttlSeconds = Math.max(1, Math.ceil(opts.windowMs / 1000));

      const res = await fetch(`${restUrl.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${restToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, ttlSeconds, "NX"],
        ]),
        cache: "no-store",
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        if (count > opts.maxRequests) {
          return { allowed: false, retryAfterSeconds: ttlSeconds, backend: "redis" };
        }
        return { allowed: true, retryAfterSeconds: 0, backend: "redis" };
      }
    } catch {
      // Fall back cleanly to in-memory bucket if Redis REST is unreachable
    }
  }

  return { ...checkRateLimit(key, opts), backend: "memory" };
}
