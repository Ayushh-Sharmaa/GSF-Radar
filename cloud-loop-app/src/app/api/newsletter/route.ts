import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { googleSheetsConfig } from "@/config/env";
import { validatePhoneForCountry } from "@/config/phoneCountries";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";
import { clampString, readBoundedJson } from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// In-memory uniqueness guard per server instance for both email and normalized contact
const seenEmails = new Set<string>();
const seenContacts = new Set<string>();

function normalizeContactKey(formatted: string): string {
  return formatted.replace(/\D/g, "");
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitDistributed(`newsletter:${ip}`, { maxRequests: 10, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many subscription attempts. Please try again later." },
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
    const source = clampString(body?.source || "GSF RADAR", 60);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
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
          error: "Duplicate entry: this email or contact number is already subscribed.",
        },
        { status: 409 }
      );
    }

    if (supabaseAdmin) {
      try {
        const { data: existingEmail } = await supabaseAdmin
          .from("newsletter_subscribers")
          .select("email")
          .eq("email", email)
          .maybeSingle();

        if (existingEmail) {
          seenEmails.add(email);
          return NextResponse.json(
            {
              duplicate: true,
              error: "Duplicate entry: this email address is already subscribed.",
            },
            { status: 409 }
          );
        }
      } catch {
        // Ignore if table schema differs
      }
    }

    const subscribedAt = new Date().toISOString();
    let sheetSynced = false;

    if (googleSheetsConfig.webhookUrl) {
      const sheetRes = await fetch(googleSheetsConfig.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          contact: phoneCheck.formatted,
          source,
          subscribedAt,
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
                "Duplicate entry: this email or contact number is already subscribed.",
            },
            { status: 409 }
          );
        }
      }

      if (!sheetRes.ok) {
        throw new Error(`Google Sheets sync failed (${sheetRes.status}).`);
      }
      sheetSynced = true;
    }

    if (supabaseAdmin) {
      try {
        await supabaseAdmin
          .from("newsletter_subscribers")
          .upsert({ email, subscribed_at: subscribedAt }, { onConflict: "email" })
          .select();
      } catch {
        // Ignore optional Supabase fallback errors when Google Sheets is primary
      }
    }

    seenEmails.add(email);
    seenContacts.add(contactKey);

    return NextResponse.json({
      status: "subscribed",
      name,
      email,
      contact: phoneCheck.formatted,
      sheetSynced,
      message: "Subscribed to GSF RADAR Weekly Digest.",
    });
  } catch (err: unknown) {
    console.error("[newsletter POST]", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to process subscription." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitDistributed(`newsletter-unsub:${ip}`, {
      maxRequests: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many unsubscribe attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const parsedBody = await readBoundedJson(req, 2048);
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status });
    }

    const email = clampString(parsedBody.data?.email, 254).toLowerCase();
    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    seenEmails.delete(email);

    let sheetRemoved = false;
    if (googleSheetsConfig.webhookUrl) {
      const sheetRes = await fetch(googleSheetsConfig.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unsubscribe",
          email,
        }),
        redirect: "follow",
      });

      if (!sheetRes.ok) {
        throw new Error(`Google Sheets unsubscribe failed (${sheetRes.status}).`);
      }

      const contentType = sheetRes.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const sheetJson = await sheetRes.json().catch(() => null);
        sheetRemoved = Boolean(sheetJson?.removed ?? true);
      } else {
        sheetRemoved = true;
      }
    }

    if (supabaseAdmin) {
      try {
        await supabaseAdmin
          .from("newsletter_subscribers")
          .delete()
          .eq("email", email);
      } catch {
        // Ignore optional Supabase fallback errors when Google Sheets is primary
      }
    }

    return NextResponse.json({
      ok: true,
      status: "unsubscribed",
      email,
      sheetRemoved,
      message: "You have been unsubscribed and removed from our subscriber list.",
    });
  } catch (err: unknown) {
    console.error("[newsletter DELETE]", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to process unsubscribe request." }, { status: 500 });
  }
}
