import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAdminSb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const eventName = String(body.eventName || "").trim().slice(0, 80);
    const category = String(body.category || "button_click").trim().slice(0, 40);
    const label = body.label ? String(body.label).trim().slice(0, 120) : null;
    const pagePath = body.pagePath
      ? String(body.pagePath).trim().slice(0, 120)
      : null;
    const metadata =
      body.metadata && typeof body.metadata === "object" ? body.metadata : null;

    if (!eventName) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const sb = getAdminSb();
    await sb.from("sankirtan_events").insert([
      {
        event_name: eventName,
        category,
        label,
        page_path: pagePath,
        metadata,
      },
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    // Non-blocking analytics endpoint
    return NextResponse.json({ ok: false });
  }
}
