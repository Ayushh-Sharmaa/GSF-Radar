import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  verifyCsrfRequest,
  getVerifiedServerUser,
} from "@/lib/auth/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isOversizedRequest } from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getVerifiedServerUser(req);
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, user }, { status: 200 });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`session:${ip}`, { maxRequests: 25, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many authentication attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  if (isOversizedRequest(req, 16_384)) {
    return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  }

  const csrf = verifyCsrfRequest(req);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason || "Forbidden" }, { status: 403 });
  }

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    return NextResponse.json(
      { error: "Authentication service is temporarily unavailable." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
    if (!idToken || idToken.length > 8192) {
      return NextResponse.json({ error: "Invalid Firebase ID token." }, { status: 400 });
    }

    const decoded = await adminAuth.verifyIdToken(idToken, true);

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION_MS,
    });

    const response = NextResponse.json({
      authenticated: true,
      uid: decoded.uid,
      role: typeof decoded.role === "string" ? decoded.role : "student",
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: sessionCookie,
      maxAge: Math.floor(SESSION_DURATION_MS / 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
  }
}

export async function DELETE(req: Request) {
  const csrf = verifyCsrfRequest(req);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason || "Forbidden" }, { status: 403 });
  }

  const adminAuth = getFirebaseAdminAuth();
  if (adminAuth) {
    try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      if (sessionCookie) {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, false);
        await adminAuth.revokeRefreshTokens(decoded.uid);
      }
    } catch {
      // Ignore already-expired cookies on sign out
    }
  }

  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    maxAge: 0,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return response;
}
