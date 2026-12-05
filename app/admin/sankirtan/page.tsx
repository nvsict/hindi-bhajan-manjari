import { createClient } from "@supabase/supabase-js";
import SankirtanAdminClient from "./SankirtanAdminClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sankirtan & Event Manager | Admin Panel",
};

async function safeSelect<T>(
  promise: PromiseLike<{
    data: T[] | null;
    error: { message?: string; code?: string } | null;
  }>,
): Promise<{ rows: T[]; missing: boolean }> {
  try {
    const { data, error } = await promise;
    if (error) {
      const msg = (error.message || "").toLowerCase();
      const missing =
        error.code === "42P01" ||
        error.code === "PGRST205" ||
        msg.includes("does not exist") ||
        msg.includes("could not find the table");
      return { rows: [], missing };
    }
    return { rows: data || [], missing: false };
  } catch {
    return { rows: [], missing: true };
  }
}

export default async function AdminSankirtanPage() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );

  const [bookingsRes, mediaRes, eventsRes, blockedRes] = await Promise.all([
    safeSelect(
      sb
        .from("sankirtan_bookings")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300),
    ),
    safeSelect(
      sb
        .from("sankirtan_media")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(200),
    ),
    safeSelect(
      sb
        .from("sankirtan_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
    ),
    safeSelect(
      sb
        .from("sankirtan_blocked_dates")
        .select("*")
        .order("date_iso", { ascending: true })
        .limit(200),
    ),
  ]);

  const tablesMissing =
    bookingsRes.missing || mediaRes.missing || eventsRes.missing;

  return (
    <SankirtanAdminClient
      tablesMissing={tablesMissing}
      initialBookings={bookingsRes.rows as any[]}
      initialMedia={mediaRes.rows as any[]}
      initialEvents={eventsRes.rows as any[]}
      initialBlockedDates={blockedRes.rows as any[]}
    />
  );
}
