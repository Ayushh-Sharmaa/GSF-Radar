import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

// Server-enforced cookie gate for admin routes; /dashboard enforces Firebase Auth
// on load and all protected API routes verify Firebase ID tokens / __session server-side.
const PROTECTED_PREFIXES = ["/admin"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (isProtectedPath(pathname)) {
    const sessionCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      const signInUrl = new URL("/sign-in", req.url);
      const targetPath = `${pathname}${search}`;
      signInUrl.searchParams.set("redirect", targetPath);
      return NextResponse.redirect(signInUrl);
    }
  }

  const gpcEnabled = req.headers.get("sec-gpc") === "1";
  const res = NextResponse.next();
  res.headers.set("Vary", "Sec-GPC");
  if (gpcEnabled) {
    res.headers.set("X-GPC-Honored", "1");
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
