"use client";

import React, { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  FaCalendarAlt,
  FaCalendarCheck,
  FaChartLine,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaCopy,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaImage,
  FaMapMarkerAlt,
  FaMousePointer,
  FaMusic,
  FaPhoneAlt,
  FaPlay,
  FaSearch,
  FaStar,
  FaSyncAlt,
  FaTimes,
  FaTrash,
  FaVideo,
  FaWhatsapp,
} from "react-icons/fa";
import { supabase } from "@/utils/supabase";
import {
  SANKIRTAN_FORMATS,
  type SankirtanMediaItem,
  extractInstagramReelId,
  extractYouTubeId,
  getFormatTitleById,
  isVerticalVideoUrl,
} from "@/lib/sankirtanData";
import {
  addSankirtanMediaAction,
  blockSankirtanDateAction,
  createSankirtanMediaSignedUploadAction,
  deleteSankirtanMediaAction,
  toggleSankirtanMediaAction,
  unblockSankirtanDateAction,
  updateSankirtanBookingAction,
} from "./actions";
import DevotionalDatePicker from "@/components/DevotionalDatePicker";

interface BookingRow {
  id: string;
  name: string;
  phone: string;
  city: string;
  event_date: string | null;
  event_type: string;
  venue_notes: string | null;
  source: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

interface EventRow {
  id: string;
  event_name: string;
  category: string;
  label: string | null;
  page_path: string | null;
  metadata: any;
  created_at: string;
}

interface BlockedDateRow {
  date_iso: string;
  reason: string | null;
  created_at: string;
}

type AdminTab = "analytics" | "bookings" | "media";

const STATUS_BADGES: Record<string, string> = {
  new: "bg-orange-100 text-orange-800 border-orange-200",
  contacted: "bg-blue-100 text-blue-800 border-blue-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  completed: "bg-gray-100 text-gray-800 border-gray-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_ACCENT_BORDER: Record<string, string> = {
  new: "border-l-4 border-l-orange-500",
  contacted: "border-l-4 border-l-blue-500",
  confirmed: "border-l-4 border-l-emerald-500",
  completed: "border-l-4 border-l-gray-400",
  cancelled: "border-l-4 border-l-red-400",
};

const CATEGORY_PILLS: Record<string, string> = {
  format_select: "bg-orange-50 text-orange-700 border-orange-200",
  media_view: "bg-blue-50 text-blue-700 border-blue-200",
  whatsapp_click: "bg-emerald-50 text-emerald-700 border-emerald-200",
  booking_submit: "bg-purple-50 text-purple-700 border-purple-200",
  page_view: "bg-gray-50 text-gray-600 border-gray-200",
  button_click: "bg-amber-50 text-amber-700 border-amber-200",
};

function formatIST(iso?: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function SankirtanAdminClient({
  tablesMissing,
  initialBookings,
  initialMedia,
  initialEvents,
  initialBlockedDates = [],
}: {
  tablesMissing: boolean;
  initialBookings: BookingRow[];
  initialMedia: SankirtanMediaItem[];
  initialEvents: EventRow[];
  initialBlockedDates?: BlockedDateRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  };

  // =========================================================================
  // ANALYTICS METRICS
  // =========================================================================
  const metrics = useMemo(() => {
    const totalClicks = initialEvents.filter(
      (e) => e.category !== "page_view",
    ).length;
    const formatClicks: Record<string, number> = {};
    let mediaViews = 0;
    let pageViews = 0;
    let whatsappClicks = 0;

    for (const ev of initialEvents) {
      if (ev.category === "format_select" && ev.label) {
        formatClicks[ev.label] = (formatClicks[ev.label] || 0) + 1;
      } else if (ev.category === "media_view") {
        mediaViews++;
      } else if (ev.category === "page_view") {
        pageViews++;
      } else if (ev.category === "whatsapp_click") {
        whatsappClicks++;
      }
    }

    const formatRanking = SANKIRTAN_FORMATS.map((f) => ({
      id: f.id,
      title: f.title,
      clicks: formatClicks[f.id] || 0,
    })).sort((a, b) => b.clicks - a.clicks);

    const maxFormatClicks = Math.max(1, ...formatRanking.map((r) => r.clicks));
    const newBookingsCount = initialBookings.filter(
      (b) => b.status === "new",
    ).length;
    const conversionPct =
      pageViews > 0
        ? ((initialBookings.length / pageViews) * 100).toFixed(1)
        : "0.0";

    return {
      totalClicks,
      mediaViews,
      pageViews,
      whatsappClicks,
      formatRanking,
      maxFormatClicks,
      newBookingsCount,
      conversionPct,
    };
  }, [initialEvents, initialBookings]);

  // =========================================================================
  // BOOKINGS SEARCH, FILTER & CALENDAR BLOCKER
  // =========================================================================
  const [bookingFilter, setBookingFilter] = useState<string>("all");
  const [bookingSearch, setBookingSearch] = useState<string>("");
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [blockDateInput, setBlockDateInput] = useState("");
  const [blockReasonInput, setBlockReasonInput] = useState("");

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: initialBookings.length,
      new: 0,
      contacted: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const b of initialBookings) {
      counts[b.status] = (counts[b.status] || 0) + 1;
    }
    return counts;
  }, [initialBookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return initialBookings.filter((b) => {
      if (bookingFilter !== "all" && b.status !== bookingFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.city.toLowerCase().includes(q) ||
        getFormatTitleById(b.event_type).toLowerCase().includes(q)
      );
    });
  }, [initialBookings, bookingFilter, bookingSearch]);

  // =========================================================================
  // MEDIA UPLOADER & LIGHTBOX STATE
  // =========================================================================
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mediaType, setMediaType] = useState<"photo" | "video">("photo");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaEventType, setMediaEventType] = useState("radha-naam");
  const [mediaCity, setMediaCity] = useState("");
  const [mediaDate, setMediaDate] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaDesc, setMediaDesc] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewMedia, setPreviewMedia] = useState<SankirtanMediaItem | null>(
    null,
  );

  const livePreviewThumb = useMemo(() => {
    if (!mediaUrl.trim()) return null;
    const ytId =
      mediaType === "video" ? extractYouTubeId(mediaUrl.trim()) : null;
    if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    if (mediaType === "photo") return mediaUrl.trim();
    return null;
  }, [mediaUrl, mediaType]);

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingFile(true);
    try {
      const signed = await createSankirtanMediaSignedUploadAction(file.name);
      if (!signed.success || !signed.objectPath || !signed.token) {
        showToast("error", signed.error || "Could not start upload.");
        return;
      }

      const { error } = await supabase.storage
        .from("sankirtan-media")
        .uploadToSignedUrl(signed.objectPath, signed.token, file);

      if (error) {
        showToast("error", error.message || "Storage upload failed.");
        return;
      }

      setMediaUrl(signed.publicUrl || "");
      setMediaType(file.type.startsWith("video/") ? "video" : "photo");
      showToast("success", "File uploaded! Fill details and click Save.");
    } catch (err: any) {
      showToast("error", err?.message || "Upload failed.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTitle.trim() || !mediaUrl.trim()) {
      showToast("error", "Title and Photo/Video URL are required.");
      return;
    }

    startTransition(async () => {
      const res = await addSankirtanMediaAction({
        title: mediaTitle,
        description: mediaDesc,
        media_type: mediaType,
        media_url: mediaUrl,
        event_type: mediaEventType,
        city: mediaCity,
        event_date: mediaDate,
        is_featured: true,
      });

      if (res.success) {
        showToast("success", "Event photo/video published to showcase!");
        setMediaTitle("");
        setMediaUrl("");
        setMediaCity("");
        setMediaDate("");
        setMediaDesc("");
        router.refresh();
      } else {
        showToast("error", res.error || "Failed to save media.");
      }
    });
  };

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      showToast("success", `Copied ${phone}`);
    } catch {
      showToast("error", "Could not copy phone.");
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl font-bold text-sm border flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-red-600 text-white border-red-500"
          }`}
        >
          {toast.type === "success" ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Studio Header Card */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1b0d04] via-[#2b1407] to-[#120802] text-white p-6 md:p-8 shadow-xl">
        <div className="absolute -right-8 -top-8 text-orange-500/10 pointer-events-none">
          <FaMusic size={180} />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-200 text-xs font-bold mb-3">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
              Sankirtan &amp; Event Studio • All India
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Sankirtan Bookings, Media &amp; Analytics
            </h1>
            <p className="text-xs md:text-sm text-orange-100/80 mt-1 max-w-2xl">
              Monitor user behavior, manage incoming event inquiries, block busy
              dates, and publish past event photos &amp; videos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold transition-colors cursor-pointer"
            >
              <FaSyncAlt className={isPending ? "animate-spin" : ""} /> Refresh
            </button>
            <a
              href="/sankirtan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs font-bold shadow-lg shadow-orange-600/30 transition-all"
            >
              <span>View Live /sankirtan</span>
              <FaExternalLinkAlt size={10} />
            </a>
          </div>
        </div>
      </div>

      {tablesMissing && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs md:text-sm flex items-start gap-3">
          <FaExclamationTriangle className="text-amber-600 mt-0.5 shrink-0" />
          <div>
            <strong>Database tables not created yet:</strong> Run{" "}
            <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
              supabase_sankirtan.sql
            </code>{" "}
            in your Supabase SQL Editor to enable live bookings, blocked dates,
            media uploads, and click tracking.
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {[
          {
            id: "analytics",
            label: "Analytics & Behavior",
            icon: FaChartLine,
            badge: metrics.totalClicks,
          },
          {
            id: "bookings",
            label: "Bookings & Calendar",
            icon: FaCalendarCheck,
            badge: initialBookings.length,
            highlight: metrics.newBookingsCount > 0,
          },
          {
            id: "media",
            label: "Photos & Videos",
            icon: FaImage,
            badge: initialMedia.length,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? "bg-orange-600 text-white shadow-md shadow-orange-600/20"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-orange-300"
              }`}
            >
              <Icon />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] ${
                  active
                    ? "bg-white/20 text-white"
                    : tab.highlight
                      ? "bg-orange-100 text-orange-700"
                      : "bg-gray-100 text-gray-600"
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* =================================================================
          TAB 1: ANALYTICS & USER BEHAVIOR
         ================================================================= */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Interactions",
                value: metrics.totalClicks,
                sub: `${metrics.whatsappClicks} WhatsApp taps included`,
                icon: FaMousePointer,
                tint: "bg-orange-50 text-orange-600",
                onClick: undefined,
              },
              {
                label: "Booking Inquiries",
                value: initialBookings.length,
                sub: `${metrics.newBookingsCount} new • ${metrics.conversionPct}% conv.`,
                icon: FaCalendarCheck,
                tint: "bg-emerald-50 text-emerald-600",
                onClick: () => setActiveTab("bookings"),
              },
              {
                label: "Gallery Opens",
                value: metrics.mediaViews,
                sub: "Past event photos/videos viewed",
                icon: FaVideo,
                tint: "bg-blue-50 text-blue-600",
                onClick: () => setActiveTab("media"),
              },
              {
                label: "/sankirtan Page Views",
                value: metrics.pageViews,
                sub: `${initialBlockedDates.length} dates blocked on calendar`,
                icon: FaEye,
                tint: "bg-purple-50 text-purple-600",
                onClick: undefined,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  onClick={kpi.onClick}
                  className={`bg-white p-5 rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5 transition-all ${
                    kpi.onClick
                      ? "cursor-pointer hover:-translate-y-0.5 hover:border-orange-200"
                      : ""
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${kpi.tint}`}
                  >
                    <Icon size={18} />
                  </div>
                  <p className="text-xs font-bold text-gray-500">{kpi.label}</p>
                  <p className="text-2xl font-black text-gray-900 mt-0.5">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">{kpi.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Format Popularity */}
            <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5">
              <h2 className="text-base font-black text-gray-900 mb-1">
                Format Popularity (&ldquo;यह चुनें&rdquo; Clicks)
              </h2>
              <p className="text-xs text-gray-500 mb-5">
                Ranked by which Sankirtan / Event format visitors select most
              </p>
              <div className="space-y-4">
                {metrics.formatRanking.map((item, idx) => (
                  <div key={item.id}>
                    <div className="flex justify-between text-xs font-bold text-gray-800 mb-1.5">
                      <span className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        {item.title}
                      </span>
                      <span className="text-orange-600">
                        {item.clicks} clicks
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.round(
                            (item.clicks / metrics.maxFormatClicks) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity Log */}
            <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5">
              <h2 className="text-base font-black text-gray-900 mb-1">
                Live User Behavior Feed
              </h2>
              <p className="text-xs text-gray-500 mb-4">
                Latest 20 interactions across Homepage &amp; /sankirtan
              </p>
              {initialEvents.length === 0 ? (
                <p className="text-xs text-gray-400 py-10 text-center">
                  No interaction events recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto pr-1">
                  {initialEvents.slice(0, 20).map((ev) => (
                    <div
                      key={ev.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              CATEGORY_PILLS[ev.category] ||
                              "bg-gray-50 text-gray-600 border-gray-200"
                            }`}
                          >
                            {ev.category}
                          </span>
                          <span className="font-bold text-gray-800 truncate">
                            {ev.event_name}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                          {ev.label ? `${ev.label} • ` : ""}
                          {ev.page_path || "/"}
                        </p>
                      </div>
                      <span className="text-[11px] text-gray-400 shrink-0">
                        {formatIST(ev.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          TAB 2: BOOKING INQUIRIES & CALENDAR BLOCKER
         ================================================================= */}
      {activeTab === "bookings" && (
        <div className="space-y-6">
          {/* Booked / Busy Dates Blocker */}
          <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-gray-900 flex items-center gap-2">
                  <FaCalendarAlt className="text-orange-600" /> Calendar
                  Booked-Dates Blocker ({initialBlockedDates.length})
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Busy dates &amp; confirmed bookings are automatically grayed
                  out on the public /sankirtan calendar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <DevotionalDatePicker
                  label="Select Date to Mark Booked"
                  value={blockDateInput}
                  onChange={setBlockDateInput}
                  blockedDates={initialBlockedDates.map((d) => d.date_iso)}
                />
              </div>
              <div className="md:col-span-5">
                <label className="block text-xs font-bold text-gray-600 mb-2">
                  Reason / City (optional)
                </label>
                <input
                  type="text"
                  value={blockReasonInput}
                  onChange={(e) => setBlockReasonInput(e.target.value)}
                  placeholder="e.g., Mathura Bhajan Sandhya"
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  disabled={isPending || !blockDateInput}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await blockSankirtanDateAction({
                        date_iso: blockDateInput,
                        reason: blockReasonInput,
                      });
                      if (res.success) {
                        showToast("success", "Date marked as booked/blocked!");
                        setBlockDateInput("");
                        setBlockReasonInput("");
                        router.refresh();
                      } else {
                        showToast("error", res.error || "Could not block date.");
                      }
                    })
                  }
                  className="w-full h-12 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
                >
                  Block Date
                </button>
              </div>
            </div>

            {initialBlockedDates.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                {initialBlockedDates.map((d) => (
                  <div
                    key={d.date_iso}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800"
                  >
                    <span>
                      {d.date_iso}
                      {d.reason ? ` • ${d.reason}` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        startTransition(async () => {
                          const res = await unblockSankirtanDateAction(
                            d.date_iso,
                          );
                          if (res.success) {
                            showToast("success", "Date unblocked.");
                            router.refresh();
                          }
                        })
                      }
                      className="text-red-600 hover:text-red-900 cursor-pointer font-black"
                      title="Unblock date"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Booking Leads List */}
          <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5 overflow-hidden">
            <div className="p-5 border-b border-gray-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-black text-gray-900">
                  Booking Leads ({filteredBookings.length})
                </h2>

                <div className="relative w-full sm:w-64">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search name, phone, city..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["all", "new", "contacted", "confirmed", "completed", "cancelled"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer transition-colors ${
                        bookingFilter === st
                          ? "bg-orange-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {st} ({statusCounts[st] || 0})
                    </button>
                  ),
                )}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <p className="p-12 text-center text-sm text-gray-400">
                No booking inquiries match this filter.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredBookings.map((b) => {
                  const notesVal =
                    editingNotes[b.id] !== undefined
                      ? editingNotes[b.id]
                      : b.admin_notes || "";
                  const hasIsoDate =
                    Boolean(b.event_date) &&
                    /^\d{4}-\d{2}-\d{2}$/.test(b.event_date || "");
                  return (
                    <div
                      key={b.id}
                      className={`p-5 space-y-3 hover:bg-orange-50/15 transition-colors ${
                        STATUS_ACCENT_BORDER[b.status] || ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-black text-gray-900 text-base">
                              {b.name}
                            </h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${
                                STATUS_BADGES[b.status] ||
                                "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {b.status}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-100">
                              {getFormatTitleById(b.event_type)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>
                              <strong>Phone:</strong> {b.phone}
                            </span>
                            <span>
                              <strong>City:</strong> {b.city}
                            </span>
                            <span>
                              <strong>Date:</strong>{" "}
                              {b.event_date || "Flexible"}
                            </span>
                            <span className="text-gray-400">
                              Received {formatIST(b.created_at)}
                            </span>
                          </p>
                          {b.venue_notes && (
                            <p className="text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 mt-2">
                              {b.venue_notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void copyPhone(b.phone)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                          >
                            <FaCopy size={11} /> Copy
                          </button>
                          <a
                            href={`tel:${b.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
                          >
                            <FaPhoneAlt size={11} /> Call
                          </a>
                          <a
                            href={`https://wa.me/91${b.phone}?text=${encodeURIComponent(
                              `राधे-राधे ${b.name} जी, Hindi Bhajan Manjari से आपके ${getFormatTitleById(b.event_type)} बुकिंग अनुरोध के संदर्भ में संपर्क कर रहे हैं।`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold"
                          >
                            <FaWhatsapp size={13} /> WhatsApp
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <select
                          value={b.status}
                          disabled={isPending}
                          onChange={(e) =>
                            startTransition(async () => {
                              const res = await updateSankirtanBookingAction({
                                id: b.id,
                                status: e.target.value,
                                admin_notes: notesVal,
                              });
                              if (res.success) {
                                showToast("success", "Booking status updated!");
                                router.refresh();
                              } else {
                                showToast(
                                  "error",
                                  res.error || "Update failed.",
                                );
                              }
                            })
                          }
                          className="h-9 px-3 rounded-lg border border-gray-200 text-xs font-bold bg-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <input
                          type="text"
                          value={notesVal}
                          onChange={(e) =>
                            setEditingNotes((prev) => ({
                              ...prev,
                              [b.id]: e.target.value,
                            }))
                          }
                          placeholder="Internal note (budget, travel, status)..."
                          className="flex-1 min-w-[180px] h-9 px-3 rounded-lg border border-gray-200 text-xs"
                        />

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await updateSankirtanBookingAction({
                                id: b.id,
                                status: b.status,
                                admin_notes: notesVal,
                              });
                              if (res.success) {
                                showToast("success", "Note saved!");
                                router.refresh();
                              } else {
                                showToast("error", res.error || "Save failed.");
                              }
                            })
                          }
                          className="h-9 px-3.5 rounded-lg bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                        >
                          Save Note
                        </button>

                        {hasIsoDate && b.status !== "confirmed" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await blockSankirtanDateAction({
                                  date_iso: b.event_date!,
                                  reason: `${b.city} (${b.name})`,
                                });
                                if (res.success) {
                                  showToast(
                                    "success",
                                    `Blocked ${b.event_date} on calendar`,
                                  );
                                  router.refresh();
                                }
                              })
                            }
                            className="h-9 px-3 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                          >
                            Block {b.event_date}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================
          TAB 3: EVENT PHOTOS & VIDEOS STUDIO
         ================================================================= */}
      {activeTab === "media" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddMedia}
            className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5 space-y-5"
          >
            <div>
              <h2 className="text-base font-black text-gray-900">
                Publish Past Event Photo or Video
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Upload directly to Supabase Storage or paste a YouTube / image
                link.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="lg:col-span-8 border-2 border-dashed border-orange-200 hover:border-orange-500 rounded-2xl p-6 text-center cursor-pointer bg-orange-50/40 transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload(e.target.files?.[0] || null);
                    e.target.value = "";
                  }}
                />
                <FaCloudUploadAlt className="mx-auto text-3xl text-orange-600 mb-2" />
                <p className="text-sm font-bold text-gray-800">
                  {uploadingFile
                    ? "Uploading to Supabase Storage..."
                    : "Click to upload Photo or Video file directly"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Supports JPG, PNG, WebP, MP4 — or paste a YouTube link below
                </p>
              </div>

              <div className="lg:col-span-4 aspect-[4/3] rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center">
                {livePreviewThumb ? (
                  <img
                    src={livePreviewThumb}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-gray-400">
                    Media Preview
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Media Type
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as any)}
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 text-sm font-semibold"
                >
                  <option value="photo">Photo</option>
                  <option value="video">Video (MP4 or YouTube)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Event Format
                </label>
                <select
                  value={mediaEventType}
                  onChange={(e) => setMediaEventType(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 text-sm font-semibold"
                >
                  {SANKIRTAN_FORMATS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="जैसे: वृंदावन में भव्य राधा नाम संकीर्तन"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Photo / Video / YouTube URL *
                </label>
                <input
                  type="url"
                  required
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://... (auto-filled after upload or paste YouTube link)"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  City / Location
                </label>
                <input
                  type="text"
                  value={mediaCity}
                  onChange={(e) => setMediaCity(e.target.value)}
                  placeholder="जैसे: मथुरा / दिल्ली"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Event Date / Label
                </label>
                <input
                  type="text"
                  value={mediaDate}
                  onChange={(e) => setMediaDate(e.target.value)}
                  placeholder="जैसे: दिसंबर 2026"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-600 mb-1.5">
                  Short Description (optional)
                </label>
                <input
                  type="text"
                  value={mediaDesc}
                  onChange={(e) => setMediaDesc(e.target.value)}
                  placeholder="कार्यक्रम का संक्षिप्त विवरण..."
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending || uploadingFile}
              className="h-11 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save & Publish to Showcase"}
            </button>
          </form>

          {/* Existing Media Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {initialMedia.map((item) => {
              const ytId =
                item.media_type === "video"
                  ? extractYouTubeId(item.media_url)
                  : null;
              const thumb =
                item.thumbnail_url ||
                (ytId
                  ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                  : item.media_type === "photo"
                    ? item.media_url
                    : null);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[1.5rem] border border-gray-100 shadow-lg shadow-gray-900/5 overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewMedia(item)}
                    className="relative aspect-[4/3] bg-gray-100 text-left cursor-pointer group"
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.title}
                        className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-orange-500">
                        <FaPlay size={28} />
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/75 text-white uppercase">
                        {item.media_type}
                      </span>
                      {item.is_featured && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                          Featured
                        </span>
                      )}
                    </div>
                    {!item.is_published && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                        Hidden
                      </span>
                    )}
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1.5">
                        <span>{getFormatTitleById(item.event_type)}</span>
                        {item.city && (
                          <span className="flex items-center gap-0.5">
                            • <FaMapMarkerAlt size={9} /> {item.city}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            startTransition(async () => {
                              await toggleSankirtanMediaAction(
                                item.id,
                                "is_featured",
                                !item.is_featured,
                              );
                              router.refresh();
                            })
                          }
                          title="Featured on Homepage"
                          className={`p-2 rounded-lg text-xs cursor-pointer ${
                            item.is_featured
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <FaStar />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            startTransition(async () => {
                              await toggleSankirtanMediaAction(
                                item.id,
                                "is_published",
                                !item.is_published,
                              );
                              router.refresh();
                            })
                          }
                          title={item.is_published ? "Published" : "Hidden"}
                          className={`p-2 rounded-lg text-xs cursor-pointer ${
                            item.is_published
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {item.is_published ? <FaEye /> : <FaEyeSlash />}
                        </button>
                      </div>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteSankirtanMediaAction(
                                  item.id,
                                );
                                setConfirmDeleteId(null);
                                if (res.success) {
                                  showToast("success", "Media deleted.");
                                  router.refresh();
                                }
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs cursor-pointer"
                          title="Delete media"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin Media Lightbox Modal */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewMedia(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-gray-900">
                  {previewMedia.title}
                </h4>
                <p className="text-xs text-gray-500">
                  {getFormatTitleById(previewMedia.event_type)}
                  {previewMedia.city ? ` • ${previewMedia.city}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMedia(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              {previewMedia.media_type === "video" ? (
                extractInstagramReelId(previewMedia.media_url) ? (
                  <iframe
                    className="w-full max-w-[360px] aspect-[9/16] max-h-[68vh]"
                    src={`https://www.instagram.com/reel/${extractInstagramReelId(
                      previewMedia.media_url,
                    )}/embed/`}
                    title={previewMedia.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : extractYouTubeId(previewMedia.media_url) ? (
                  <iframe
                    className={`w-full ${
                      isVerticalVideoUrl(previewMedia.media_url)
                        ? "max-w-[360px] aspect-[9/16] max-h-[68vh]"
                        : "aspect-video"
                    }`}
                    src={`https://www.youtube.com/embed/${extractYouTubeId(
                      previewMedia.media_url,
                    )}?autoplay=1`}
                    title={previewMedia.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={previewMedia.media_url}
                    controls
                    autoPlay
                    className="w-full max-h-[70vh]"
                  />
                )
              ) : (
                <img
                  src={previewMedia.media_url}
                  alt={previewMedia.title}
                  className="w-full max-h-[70vh] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
