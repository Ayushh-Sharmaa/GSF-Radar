import { NextResponse } from "next/server";
import { getVerifiedServerUser } from "@/lib/auth/server";
import { supabaseAdmin } from "@/lib/supabase";
import { checkRateLimitDistributed, getClientIp } from "@/lib/security/rateLimit";
import {
  isValidOpportunityId,
  isValidOpportunityStatus,
  readBoundedJson,
} from "@/lib/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
        return NextResponse.json({ data: [], warning: "Table not initialized" });
      }
      throw error;
    }

    return NextResponse.json({ data: data || [] });
  } catch (error: unknown) {
    console.error("[opportunities/status GET]", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Failed to fetch tracking status." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getVerifiedServerUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip = getClientIp(req);
    const limit = await checkRateLimitDistributed(`status:${user.uid}:${ip}`, { maxRequests: 60, windowMs: 5 * 60 * 1000 });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many updates. Please slow down." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const parsedBody = await readBoundedJson(req, 4096);
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status });
    }

    const body = parsedBody.data;
    const opportunityId = body?.opportunityId;
    const status = body?.status;
    const bookmarked = body?.bookmarked;

    if (!isValidOpportunityId(opportunityId)) {
      return NextResponse.json({ error: "Invalid opportunityId." }, { status: 400 });
    }

    if (status !== undefined && !isValidOpportunityStatus(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    if (bookmarked !== undefined && typeof bookmarked !== "boolean") {
      return NextResponse.json({ error: "Invalid bookmarked value." }, { status: 400 });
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
      .select("opportunity_id, status, bookmarked");

    if (error) throw error;

    return NextResponse.json({ data: data?.[0] });
  } catch (error: unknown) {
    console.error("[opportunities/status POST]", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Failed to update tracking status." }, { status: 500 });
  }
}
