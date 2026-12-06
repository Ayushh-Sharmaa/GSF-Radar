import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { googleSheetsConfig } from "@/config/env";
import { validatePhoneForCountry } from "@/config/phoneCountries";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";
    const countryIso = typeof body?.countryIso === "string" ? body.countryIso.trim() : "OTHER";
    const source = typeof body?.source === "string" ? body.source.trim() : "GSF RADAR";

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
        }),
        redirect: "follow",
      });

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

    return NextResponse.json({
      status: "subscribed",
      name,
      email,
      contact: phoneCheck.formatted,
      sheetSynced,
      message: "Subscribed to GSF RADAR Weekly Digest.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process subscription";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
