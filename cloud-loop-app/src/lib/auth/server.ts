import "server-only";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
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

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    ""
  ).trim();
}

function mapJwtPayload(payload: JWTPayload & Record<string, unknown>): AuthenticatedServerUser | null {
  const uid =
    (typeof payload.uid === "string" && payload.uid) ||
    (typeof payload.sub === "string" && payload.sub) ||
    (typeof payload.user_id === "string" && payload.user_id) ||
    "";
  if (!uid) return null;

  return {
    uid,
    email: typeof payload.email === "string" ? payload.email : null,
    emailVerified: Boolean(payload.email_verified),
    name: typeof payload.name === "string" ? payload.name : null,
    picture: typeof payload.picture === "string" ? payload.picture : null,
    role: typeof payload.role === "string" ? payload.role : "student",
  };
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<AuthenticatedServerUser | null> {
  const projectId = getFirebaseProjectId();
  if (!projectId || !idToken) return null;

  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    });
    return mapJwtPayload(payload as JWTPayload & Record<string, unknown>);
  } catch {
    return null;
  }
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
 * Verifies either an Authorization Bearer ID token (via Google JWKS / jose, zero native deps)
 * or the HTTP-only __session cookie (lazy-loading firebase-admin only when a session cookie is present).
 */
export async function getVerifiedServerUser(req?: Request): Promise<AuthenticatedServerUser | null> {
  let bearerToken = "";
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      bearerToken = authHeader.slice(7).trim();
    }
  }

  if (bearerToken) {
    return verifyFirebaseIdToken(bearerToken);
  }

  let sessionCookie = "";
  try {
    const cookieStore = await cookies();
    sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value ?? "";
  } catch {
    sessionCookie = "";
  }

  if (!sessionCookie) {
    return null;
  }

  try {
    const { getFirebaseAdminAuth } = await import("@/lib/firebase/admin");
    const adminAuth = getFirebaseAdminAuth();
    if (!adminAuth) return null;
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return mapJwtPayload(decoded as unknown as JWTPayload & Record<string, unknown>);
  } catch {
    return null;
  }
}
