"use server";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

async function requireAdminAuth(): Promise<
  { ok: true; email: string } | { ok: false; error: string }
> {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll() {},
        },
      },
    );
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return { ok: false, error: "Unauthorized: Admin login required." };
    }
    return { ok: true, email: user.email || user.id };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Auth verification failed." };
  }
}

function revalidateSankirtanPaths() {
  revalidatePath("/");
  revalidatePath("/sankirtan");
  revalidatePath("/admin/sankirtan");
}

export async function createSankirtanMediaSignedUploadAction(filename: string) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    await sb.storage
      .createBucket("sankirtan-media", { public: true })
      .catch(() => {});

    const cleanName = filename
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/_{2,}/g, "_");
    const objectPath = `${Date.now()}_${cleanName}`;

    const { data, error } = await sb.storage
      .from("sankirtan-media")
      .createSignedUploadUrl(objectPath);

    if (error || !data?.signedUrl) {
      return {
        success: false,
        error: error?.message || "Could not create signed upload URL.",
      };
    }

    const { data: pub } = sb.storage
      .from("sankirtan-media")
      .getPublicUrl(objectPath);

    return {
      success: true,
      signedUrl: data.signedUrl,
      token: data.token,
      objectPath,
      publicUrl: pub.publicUrl,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || "Upload init failed." };
  }
}

export async function addSankirtanMediaAction(payload: {
  title: string;
  description?: string;
  media_type: "photo" | "video";
  media_url: string;
  thumbnail_url?: string;
  event_type: string;
  city?: string;
  event_date?: string;
  is_featured?: boolean;
}) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    const { error } = await sb.from("sankirtan_media").insert([
      {
        title: payload.title.trim(),
        description: payload.description?.trim() || null,
        media_type: payload.media_type === "video" ? "video" : "photo",
        media_url: payload.media_url.trim(),
        thumbnail_url: payload.thumbnail_url?.trim() || null,
        event_type: payload.event_type || "radha-naam",
        city: payload.city?.trim() || null,
        event_date: payload.event_date?.trim() || null,
        is_featured: payload.is_featured !== false,
        is_published: true,
      },
    ]);

    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to add media." };
  }
}

export async function toggleSankirtanMediaAction(
  id: string,
  field: "is_published" | "is_featured",
  value: boolean,
) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    const { error } = await sb
      .from("sankirtan_media")
      .update({ [field]: value })
      .eq("id", id);

    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Update failed." };
  }
}

export async function deleteSankirtanMediaAction(id: string) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    const { error } = await sb.from("sankirtan_media").delete().eq("id", id);
    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Delete failed." };
  }
}

export async function updateSankirtanBookingAction(payload: {
  id: string;
  status: string;
  admin_notes?: string;
}) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    const { error } = await sb
      .from("sankirtan_bookings")
      .update({
        status: payload.status,
        admin_notes: payload.admin_notes?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payload.id);

    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to update booking.",
    };
  }
}

export async function blockSankirtanDateAction(payload: {
  date_iso: string;
  reason?: string;
}) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const dateIso = String(payload.date_iso || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
      return { success: false, error: "Invalid date format (YYYY-MM-DD)." };
    }
    const sb = getAdminSupabase();
    const { error } = await sb.from("sankirtan_blocked_dates").upsert(
      {
        date_iso: dateIso,
        reason: payload.reason?.trim() || "Booked / Unavailable",
      },
      { onConflict: "date_iso" },
    );
    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to block date." };
  }
}

export async function unblockSankirtanDateAction(dateIso: string) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  try {
    const sb = getAdminSupabase();
    const { error } = await sb
      .from("sankirtan_blocked_dates")
      .delete()
      .eq("date_iso", dateIso);
    if (error) throw new Error(error.message);
    revalidateSankirtanPaths();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to unblock date." };
  }
}
