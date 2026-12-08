/**
 * Server-side input validation, payload size guards, and safe error helpers.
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
