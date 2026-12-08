import { NextResponse } from "next/server";
import { googleSheetsConfig } from "@/config/env";
import { validatePhoneForCountry } from "@/config/phoneCountries";

export const runtime = "nodejs";

const TOTAL_SLOTS = 500;
const SHEET_NAME = "My 2027: Make It Happen Night";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const seenEmails = new Set<string>();
const seenContacts = new Set<string>();
let memoryRegisteredCount = 0;

function normalizeContactKey(formatted: string): string {
  return formatted.replace(/\D/g, "");
}

async function fetchLiveSheetCount(): Promise<number | null> {
  const url = googleSheetsConfig.my2027WebhookUrl;
  if (!url) return null;
  try {
    const separator = url.includes("?") ? "&" : "?";
    const res = await fetch(
      `${url}${separator}sheet=${encodeURIComponent(SHEET_NAME)}`,
      { method: "GET", cache: "no-store", redirect: "follow" }
    );
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (typeof data?.count === "number" && Number.isFinite(data.count)) {
      return Math.max(0, Math.floor(data.count));
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET() {
  const liveCount = await fetchLiveSheetCount();
  const registeredCount =
    liveCount !== null ? Math.max(liveCount, memoryRegisteredCount) : memoryRegisteredCount;
  const clamped = Math.min(TOTAL_SLOTS, registeredCount);

  return NextResponse.json({
    totalSlots: TOTAL_SLOTS,
    registeredCount: clamped,
    remainingSlots: Math.max(0, TOTAL_SLOTS - clamped),
    sheetName: SHEET_NAME,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";
    const countryIso = typeof body?.countryIso === "string" ? body.countryIso.trim() : "OTHER";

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

    const contactKey = normalizeContactKey(phoneCheck.formatted);

    if (seenEmails.has(email) || seenContacts.has(contactKey)) {
      return NextResponse.json(
        {
          duplicate: true,
          error: "Duplicate entry: this email or contact number is already registered for the event.",
        },
        { status: 409 }
      );
    }

    const currentLive = await fetchLiveSheetCount();
    const currentCount = currentLive !== null ? Math.max(currentLive, memoryRegisteredCount) : memoryRegisteredCount;
    if (currentCount >= TOTAL_SLOTS) {
      return NextResponse.json(
        { error: "All 500 slots for My 2027: Make It Happen Night are currently filled." },
        { status: 409 }
      );
    }

    const registeredAt = new Date().toISOString();
    let sheetSynced = false;
    let updatedCount = currentCount + 1;

    if (googleSheetsConfig.my2027WebhookUrl) {
      const sheetRes = await fetch(googleSheetsConfig.my2027WebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          contact: phoneCheck.formatted,
          sheetName: SHEET_NAME,
          source: "My 2027 Popup",
          registeredAt,
          checkDuplicate: true,
        }),
        redirect: "follow",
      });

      const contentType = sheetRes.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const sheetJson = await sheetRes.json().catch(() => null);
        if (sheetJson?.duplicate) {
          seenEmails.add(email);
          seenContacts.add(contactKey);
          return NextResponse.json(
            {
              duplicate: true,
              error:
                sheetJson.error ||
                "Duplicate entry: this email or contact number is already registered for the event.",
            },
            { status: 409 }
          );
        }
        if (typeof sheetJson?.count === "number" && Number.isFinite(sheetJson.count)) {
          updatedCount = Math.max(updatedCount, Math.floor(sheetJson.count));
        }
      }

      if (!sheetRes.ok) {
        throw new Error(`Google Sheets registration sync failed (${sheetRes.status}).`);
      }
      sheetSynced = true;
    }

    seenEmails.add(email);
    seenContacts.add(contactKey);
    memoryRegisteredCount = Math.min(TOTAL_SLOTS, updatedCount);

    return NextResponse.json({
      status: "registered",
      name,
      email,
      contact: phoneCheck.formatted,
      sheetSynced,
      totalSlots: TOTAL_SLOTS,
      registeredCount: memoryRegisteredCount,
      remainingSlots: Math.max(0, TOTAL_SLOTS - memoryRegisteredCount),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to register for event.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
