import "server-only";
import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
} from "@/lib/auth/constants";

export {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
};

export interface AuthenticatedServerUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
  role: string;
}

function mapDecodedToken(decoded: DecodedIdToken): AuthenticatedServerUser {
  const claimRole = typeof decoded.role === "string" ? decoded.role : "student";
  return {
    uid: decoded.uid,
    email: decoded.email ?? null,
    emailVerified: Boolean(decoded.email_verified),
    name: typeof decoded.name === "string" ? decoded.name : null,
    picture: typeof decoded.picture === "string" ? decoded.picture : null,
    role: claimRole,
  };
}

/**
 * Validates same-origin + custom-header CSRF protection for session-mutating endpoints.
 */
export function verifyCsrfRequest(req: Request): { ok: boolean; reason?: string } {
  const customHeader = req.headers.get(CSRF_HEADER_NAME);
  if (customHeader !== CSRF_HEADER_VALUE) {
    return { ok: false, reason: "Missing or invalid CSRF header." };
  }

  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return { ok: false, reason: "Cross-site fetch metadata rejected." };
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return { ok: false, reason: "Cross-origin request rejected." };
      }
    } catch {
      return { ok: false, reason: "Invalid origin header." };
    }
  }

  return { ok: true };
}

/**
 * Verifies either an Authorization Bearer ID token or the HTTP-only __session cookie.
 * Enforces revocation checks via Firebase Admin SDK.
 */
export async function getVerifiedServerUser(req?: Request): Promise<AuthenticatedServerUser | null> {
  let bearerToken = "";
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      bearerToken = authHeader.slice(7).trim();
    }
  }

  let sessionCookie = "";
  if (!bearerToken) {
    try {
      const cookieStore = await cookies();
      sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value ?? "";
    } catch {
      sessionCookie = "";
    }
  }

  if (!bearerToken && !sessionCookie) {
    return null;
  }

  try {
    const adminAuth = getFirebaseAdminAuth();
    if (!adminAuth) return null;

    if (bearerToken) {
      const decoded = await adminAuth.verifyIdToken(bearerToken, true);
      return mapDecodedToken(decoded);
    }

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return mapDecodedToken(decoded);
  } catch {
    return null;
  }
}
