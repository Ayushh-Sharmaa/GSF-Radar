/**
 * Server-side input validation, bounded JSON body parsing, and safe error helpers.
 */

export const ALLOWED_OPPORTUNITY_STATUSES = new Set([
  "None",
  "Applied",
  "Under Review",
  "Not Interested",
]);

const OPPORTUNITY_ID_RE = /^[a-zA-Z0-9_-]{1,120}$/;

export function isValidOpportunityId(value: unknown): value is string {
  return typeof value === "string" && OPPORTUNITY_ID_RE.test(value.trim());
}

export function isValidOpportunityStatus(value: unknown): value is string {
  return typeof value === "string" && ALLOWED_OPPORTUNITY_STATUSES.has(value);
}

export function isOversizedRequest(req: Request, maxBytes = 16_384): boolean {
  const lenHeader = req.headers.get("content-length");
  if (!lenHeader) return false;
  const parsed = Number.parseInt(lenHeader, 10);
  return Number.isFinite(parsed) && parsed > maxBytes;
}

export function clampString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export type BoundedJsonResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; error: string };

/**
 * Enforces Content-Type: application/json, Content-Length cap, and streaming byte cap
 * (protects against Transfer-Encoding: chunked payloads and malformed JSON).
 */
export async function readBoundedJson(
  req: Request,
  maxBytes = 16_384
): Promise<BoundedJsonResult> {
  const contentType = req.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType && !contentType.includes("application/json")) {
    return { ok: false, status: 415, error: "Content-Type must be application/json." };
  }

  if (isOversizedRequest(req, maxBytes)) {
    return { ok: false, status: 413, error: "Payload too large." };
  }

  if (!req.body) {
    return { ok: false, status: 400, error: "Request body is required." };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, status: 413, error: "Payload too large." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const rawText = new TextDecoder().decode(combined);
  if (!rawText.trim()) {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "JSON body must be an object." };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: "Malformed JSON payload." };
  }
}
