import { NextResponse } from "next/server";
import { googleSheetsConfig } from "@/config/env";
import { validatePhoneForCountry } from "@/config/phoneCountries";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";
import { clampString, readBoundedJson } from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const TOTAL_SLOTS = 500;
const SHEET_NAME = "My 2027: Make It Happen Night";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const seenEmails = new Set<string>();
let memoryRegisteredCount = 0;

async function fetchLiveSheetStatus(
  email?: string
): Promise<{ count: number | null; emailFound: boolean }> {
  const url = googleSheetsConfig.my2027WebhookUrl;
  if (!url) return { count: null, emailFound: false };
  try {
    const separator = url.includes("?") ? "&" : "?";
    const emailQuery = email ? `&email=${encodeURIComponent(email)}` : "";
    const res = await fetch(
      `${url}${separator}sheet=${encodeURIComponent(SHEET_NAME)}${emailQuery}&t=${Date.now()}`,
      { method: "GET", cache: "no-store", redirect: "follow" }
    );
    if (!res.ok) return { count: null, emailFound: false };
    const data = await res.json().catch(() => null);
    const count =
      typeof data?.count === "number" && Number.isFinite(data.count)
        ? Math.max(0, Math.floor(data.count))
        : null;
    const emailFound = Boolean(data?.registered || data?.emailFound);
    return { count, emailFound };
  } catch {
    return { count: null, emailFound: false };
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const checkEmail = searchParams.get("email")?.trim().toLowerCase() || "";
  const sheetStatus = await fetchLiveSheetStatus(checkEmail || undefined);
  const registeredCount =
    sheetStatus.count !== null ? sheetStatus.count : memoryRegisteredCount;
  const clamped = Math.min(TOTAL_SLOTS, registeredCount);

  const isRegistered = Boolean(
    checkEmail && (seenEmails.has(checkEmail) || sheetStatus.emailFound)
  );

  return NextResponse.json(
    {
      totalSlots: TOTAL_SLOTS,
      registeredCount: clamped,
      remainingSlots: Math.max(0, TOTAL_SLOTS - clamped),
      sheetName: SHEET_NAME,
      sheetConfigured: Boolean(googleSheetsConfig.my2027WebhookUrl),
      liveSyncOk: sheetStatus.count !== null,
      ...(checkEmail ? { isRegistered } : {}),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitDistributed(`my2027:${ip}`, { maxRequests: 10, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const parsedBody = await readBoundedJson(req, 4096);
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status });
    }

    const body = parsedBody.data;
    const name = clampString(body?.name, 120);
    const email = clampString(body?.email, 254).toLowerCase();
    const contact = clampString(body?.contact, 40);
    const countryIso = clampString(body?.countryIso || "OTHER", 10);

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const phoneCheck = validatePhoneForCountry(contact, countryIso);
    if (!phoneCheck.valid) {
      return NextResponse.json(
        { error: phoneCheck.error || "Please enter a valid contact number." },
        { status: 400 }
      );
    }

    if (seenEmails.has(email)) {
      return NextResponse.json(
        {
          duplicate: true,
          error: "Duplicate entry: this email is already registered for the event.",
        },
        { status: 409 }
      );
    }

    const webhookUrl = googleSheetsConfig.my2027WebhookUrl;
    if (!webhookUrl) {
      return NextResponse.json(
        {
          error:
            "MY_2027_SHEETS_WEBHOOK_URL is not active on this deployment. Add it in Vercel and redeploy.",
        },
        { status: 503 }
      );
    }

    const currentLive = (await fetchLiveSheetStatus()).count;
    const currentCount = currentLive !== null ? currentLive : memoryRegisteredCount;
    if (currentCount >= TOTAL_SLOTS) {
      return NextResponse.json(
        { error: "All 500 slots for My 2027: Make It Happen Night are currently filled." },
        { status: 409 }
      );
    }

    const registeredAt = new Date().toISOString();
    let updatedCount = currentCount + 1;

    const sheetRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        contact: phoneCheck.formatted,
        sheetName: SHEET_NAME,
        source: "My 2027 Event Page",
        registeredAt,
        checkDuplicate: true,
      }),
      redirect: "follow",
    });

    const contentType = sheetRes.headers.get("content-type") || "";
    const sheetJson = contentType.includes("application/json")
      ? await sheetRes.json().catch(() => null)
      : null;

    if (!sheetRes.ok || !sheetJson) {
      throw new Error(
        `Google Sheet webhook error (${sheetRes.status}). Ensure Apps Script is deployed with 'Who has access: Anyone'.`
      );
    }

    if (sheetJson.duplicate) {
      seenEmails.add(email);
      return NextResponse.json(
        {
          duplicate: true,
          error:
            sheetJson.error ||
            "Duplicate entry: this email is already registered for the event.",
        },
        { status: 409 }
      );
    }

    if (sheetJson.ok === false) {
      throw new Error(sheetJson.error || "Google Sheet rejected the registration.");
    }

    if (typeof sheetJson.count === "number" && Number.isFinite(sheetJson.count)) {
      updatedCount = Math.floor(sheetJson.count);
    }

    seenEmails.add(email);
    memoryRegisteredCount = Math.min(TOTAL_SLOTS, updatedCount);

    return NextResponse.json({
      status: "registered",
      name,
      email,
      contact: phoneCheck.formatted,
      sheetSynced: true,
      totalSlots: TOTAL_SLOTS,
      registeredCount: memoryRegisteredCount,
      remainingSlots: Math.max(0, TOTAL_SLOTS - memoryRegisteredCount),
    });
  } catch (err: unknown) {
    console.error("[my-2027-register POST]", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to register for event." }, { status: 500 });
  }
}
