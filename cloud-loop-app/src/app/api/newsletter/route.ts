import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (supabaseAdmin) {
      await supabaseAdmin
        .from("newsletter_subscribers")
        .upsert({ email, subscribed_at: new Date().toISOString() }, { onConflict: "email" })
        .select();
    }

    return NextResponse.json({
      status: "subscribed",
      email,
      message: "Subscribed to Cloud Loop Weekly Digest.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process subscription";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
