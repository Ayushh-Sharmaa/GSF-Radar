import { NextResponse } from "next/server";
import { getVerifiedServerUser } from "@/lib/auth/server";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const user = await getVerifiedServerUser(req);
    if (!user || !supabaseAdmin) {
      return NextResponse.json({ data: [] });
    }

    const { data, error } = await supabaseAdmin
      .from("tracked_opportunities")
      .select("opportunity_id, status, bookmarked")
      .eq("user_id", user.uid);

    if (error) {
      if (error.code === "P0001" || error.message.includes("does not exist")) {
        return NextResponse.json({ data: [], warning: "Table does not exist yet" });
      }
      throw error;
    }

    return NextResponse.json({ data: data || [] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tracking status";
    console.error("Supabase GET error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getVerifiedServerUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { opportunityId, status, bookmarked } = body;

    if (!opportunityId) {
      return NextResponse.json({ error: "Missing opportunityId" }, { status: 400 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json({
        data: { user_id: user.uid, opportunity_id: opportunityId, status, bookmarked },
        localOnly: true,
      });
    }

    const payload: Record<string, unknown> = {
      user_id: user.uid,
      opportunity_id: opportunityId,
      updated_at: new Date().toISOString(),
    };

    if (status !== undefined) payload.status = status;
    if (bookmarked !== undefined) payload.bookmarked = bookmarked;

    const { data, error } = await supabaseAdmin
      .from("tracked_opportunities")
      .upsert(payload, { onConflict: "user_id,opportunity_id" })
      .select();

    if (error) throw error;

    return NextResponse.json({ data: data?.[0] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update tracking status";
    console.error("Supabase POST error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
