import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getFormatTitleById } from "@/lib/sankirtanData";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

function getAdminSb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendFreeInstantBookingAlerts(lead: {
  name: string;
  phone: string;
  city: string;
  eventDate: string | null;
  eventType: string;
  venueNotes: string | null;
}) {
  const formatTitle = getFormatTitleById(lead.eventType);
  const waHref = `https://wa.me/91${lead.phone}?text=${encodeURIComponent(
    `राधे-राधे ${lead.name} जी, Hindi Bhajan Manjari से आपके ${formatTitle} बुकिंग अनुरोध के संदर्भ में संपर्क कर रहे हैं।`,
  )}`;

  // 1. Free Email Alert via existing BREVO_API_KEY
  const brevoKey = process.env.BREVO_API_KEY;
  const alertEmail =
    process.env.SANKIRTAN_ALERT_EMAIL || "contact@hindibhajanmanjari.com";

  if (brevoKey) {
    try {
      const brevoRes = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": brevoKey,
        },
        body: JSON.stringify({
          sender: {
            name: "Hindi Bhajan Manjari Bookings",
            email: "contact@hindibhajanmanjari.com",
          },
          to: [{ email: alertEmail, name: "Sankirtan Admin" }],
          subject: `🙏 नई संकीर्तन बुकिंग: ${lead.name} (${lead.city}) — ${formatTitle}`,
          htmlContent: `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#fffdfa;color:#1c1917;border:1px solid #fed7aa;border-radius:16px;">
              <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#ea580c;text-transform:uppercase;">New Sankirtan Lead • Hindi Bhajan Manjari</p>
              <h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#111827;">${escapeHtml(formatTitle)}</h2>
              <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
                <tr><td style="padding:6px 0;color:#6b7280;width:110px;">नाम:</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(lead.name)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;">मोबाइल:</td><td style="padding:6px 0;font-weight:700;">+91 ${escapeHtml(lead.phone)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;">शहर:</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(lead.city)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;">तिथि:</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(lead.eventDate || "तिथि तय नहीं")}</td></tr>
                ${lead.venueNotes ? `<tr><td style="padding:6px 0;color:#6b7280;vertical-align:top;">विवरण:</td><td style="padding:6px 0;">${escapeHtml(lead.venueNotes)}</td></tr>` : ""}
              </table>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a href="tel:+91${lead.phone}" style="display:inline-block;padding:11px 18px;background:#ea580c;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">📞 अभी कॉल करें</a>
                <a href="${waHref}" style="display:inline-block;padding:11px 18px;background:#16a34a;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">💬 WhatsApp करें</a>
                <a href="https://www.hindibhajanmanjari.com/admin/sankirtan" style="display:inline-block;padding:11px 18px;background:#111827;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">Admin Panel देखें</a>
              </div>
            </div>
          `,
        }),
      });
      if (!brevoRes.ok) {
        const errText = await brevoRes.text().catch(() => "");
        console.error("[Sankirtan Brevo Alert Failed]", brevoRes.status, errText);
      }
    } catch {
      // Non-blocking
    }
  }

  // 2. Optional Free Telegram Bot Alert (if TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID are set)
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    try {
      const text = `🙏 नई संकीर्तन बुकिंग!\nकार्यक्रम: ${formatTitle}\nनाम: ${lead.name}\nफ़ोन: +91${lead.phone}\nशहर: ${lead.city}\nतिथि: ${lead.eventDate || "तय नहीं"}${lead.venueNotes ? `\nनोट: ${lead.venueNotes}` : ""}`;
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChatId, text }),
      });
    } catch {
      // Non-blocking
    }
  }

  // 3. Optional Free ntfy.sh Push Alert (zero IP restrictions, no account needed)
  const ntfyTopic = process.env.NTFY_TOPIC;
  if (ntfyTopic) {
    try {
      await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
        method: "POST",
        headers: {
          Title: `New Sankirtan Lead: ${lead.name} (${lead.city})`,
          Priority: "high",
          Tags: "bell,pray",
        },
        body: `${formatTitle}\nPhone: +91${lead.phone}\nDate: ${lead.eventDate || "TBD"}${lead.venueNotes ? `\nNote: ${lead.venueNotes}` : ""}`,
      });
    } catch {
      // Non-blocking
    }
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = String(body.name || "").trim().slice(0, 100);
    const phone = normalizePhone(String(body.phone || ""));
    const city = String(body.city || "").trim().slice(0, 120);
    const eventDate = body.eventDate
      ? String(body.eventDate).trim().slice(0, 40)
      : null;
    const eventType = String(body.eventType || "radha-naam")
      .trim()
      .slice(0, 60);
    const venueNotes = body.venueNotes
      ? String(body.venueNotes).trim().slice(0, 600)
      : null;
    const source = String(body.source || "sankirtan_page").slice(0, 40);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "कृपया अपना पूरा नाम दर्ज करें।" },
        { status: 400 },
      );
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।" },
        { status: 400 },
      );
    }

    if (city.length < 2) {
      return NextResponse.json(
        { error: "कृपया शहर या आयोजन स्थान का नाम दर्ज करें।" },
        { status: 400 },
      );
    }

    const sb = getAdminSb();

    if (eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      const [blockedCheck, confirmedCheck] = await Promise.all([
        sb
          .from("sankirtan_blocked_dates")
          .select("date_iso")
          .eq("date_iso", eventDate)
          .limit(1),
        sb
          .from("sankirtan_bookings")
          .select("id")
          .eq("event_date", eventDate)
          .eq("status", "confirmed")
          .limit(1),
      ]);

      const isBlocked = (blockedCheck.data?.length ?? 0) > 0;
      const isConfirmed = (confirmedCheck.data?.length ?? 0) > 0;

      if (isBlocked || isConfirmed) {
        return NextResponse.json(
          { error: "यह तिथि पहले से बुक है। कृपया कोई अन्य उपलब्ध तिथि चुनें।" },
          { status: 409 },
        );
      }
    }

    const { data, error } = await sb
      .from("sankirtan_bookings")
      .insert([
        {
          name,
          phone,
          city,
          event_date: eventDate,
          event_type: eventType,
          venue_notes: venueNotes,
          source,
          status: "new",
        },
      ])
      .select("id")
      .single();

    if (error) {
      console.error("[sankirtan/book] Insert error:", error.message);
      return NextResponse.json(
        { error: "बुकिंग अनुरोध सहेजने में त्रुटि आई। कृपया पुनः प्रयास करें।" },
        { status: 500 },
      );
    }

    // Track conversion event & send free instant alert in parallel
    await Promise.allSettled([
      sb.from("sankirtan_events").insert([
        {
          event_name: "booking_submitted",
          category: "booking_submit",
          label: eventType,
          page_path: source === "homepage" ? "/" : "/sankirtan",
          metadata: { city, hasDate: Boolean(eventDate) },
        },
      ]),
      sendFreeInstantBookingAlerts({
        name,
        phone,
        city,
        eventDate,
        eventType,
        venueNotes,
      }),
    ]);

    return NextResponse.json({ ok: true, bookingId: data?.id || null });
  } catch (err: any) {
    console.error("[sankirtan/book] Unexpected error:", err);
    return NextResponse.json(
      { error: "सर्वर में अस्थायी समस्या आई। कृपया पुनः प्रयास करें।" },
      { status: 500 },
    );
  }
}
