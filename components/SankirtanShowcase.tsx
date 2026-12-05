"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaMusic,
  FaPlay,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import { GiLotusFlower } from "react-icons/gi";
import ScrollReveal from "./ScrollReveal";
import {
  MANDAL_ARRANGEMENT_INFO,
  SANKIRTAN_FORMATS,
  type SankirtanMediaItem,
  extractYouTubeId,
  getFormatTitleById,
} from "@/lib/sankirtanData";

export function trackSankirtanClientEvent(payload: {
  eventName: string;
  category: string;
  label?: string;
  pagePath?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], {
        type: "application/json",
      });
      navigator.sendBeacon("/api/sankirtan/track", blob);
      return;
    }
    fetch("/api/sankirtan/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

export default function SankirtanShowcase({
  media,
}: {
  media: SankirtanMediaItem[];
}) {
  const [activeMedia, setActiveMedia] = useState<SankirtanMediaItem | null>(
    null,
  );

  const featuredMedia = (media || []).slice(0, 6);

  return (
    <section
      id="sankirtan-seva"
      className="mt-14 md:mt-18 scroll-mt-24"
      aria-label="संकीर्तन एवं भजन संध्या बुकिंग"
    >
      {/* Section Header — matches LatestGyanSection & BhajanList */}
      <ScrollReveal yOffset={20}>
        <div className="flex flex-row items-center justify-between border-b border-orange-100 dark:border-[#2a1d12] pb-3 md:pb-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
              <GiLotusFlower className="text-sm" /> संपूर्ण भारत में सेवा उपलब्ध
            </div>
            <h2
              lang="hi"
              className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100 font-hindi tracking-tight flex items-center gap-2 md:gap-3 transition-colors"
            >
              भव्य संकीर्तन एवं{" "}
              <span className="text-orange-600">भजन संध्या</span>
            </h2>
          </div>

          <Link
            href="/sankirtan"
            onClick={() =>
              trackSankirtanClientEvent({
                eventName: "homepage_view_all_click",
                category: "button_click",
                label: "सभी सेवाएँ देखें",
                pagePath: "/",
              })
            }
            className="text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 group outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded px-1 shrink-0"
          >
            <span className="hidden sm:inline">सभी सेवाएँ देखें</span>
            <span className="sm:hidden">विवरण</span>
            <FaArrowRight className="group-hover:translate-x-1 transition-transform text-xs" />
          </Link>
        </div>
      </ScrollReveal>

      {/* Mandal & Arrangement Banner — styled like LetterPromo */}
      <ScrollReveal yOffset={24}>
        <div className="relative overflow-hidden rounded-3xl border border-orange-200 dark:border-[#2a1d12] bg-gradient-to-br from-orange-50 to-amber-50 dark:from-[#110c08] dark:to-[#1a120b] p-6 md:p-8 shadow-sm mb-8">
          <div className="absolute -top-8 -right-8 text-orange-200/40 dark:text-orange-900/20 transform rotate-12 pointer-events-none">
            <FaMusic size={150} />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 font-bold text-[11px] uppercase tracking-wider mb-3 border border-orange-200/60 dark:border-orange-900/40">
                <FaUsers /> {MANDAL_ARRANGEMENT_INFO.leadArtist}
              </div>

              <h3
                lang="hi"
                className="font-hindi font-black text-xl md:text-2xl text-gray-900 dark:text-gray-100 mb-2"
              >
                {MANDAL_ARRANGEMENT_INFO.heading}
              </h3>

              <p
                lang="hi"
                className="font-hindi text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl"
              >
                {MANDAL_ARRANGEMENT_INFO.body}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {MANDAL_ARRANGEMENT_INFO.instruments.map((inst) => (
                  <span
                    key={inst}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-white/80 dark:bg-white/5 text-gray-700 dark:text-gray-200 border border-orange-100 dark:border-[#2a1d12]"
                  >
                    <FaCheckCircle className="text-orange-500 text-[10px]" />{" "}
                    {inst}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2.5">
              <Link
                href="/sankirtan#book"
                onClick={() =>
                  trackSankirtanClientEvent({
                    eventName: "homepage_book_now_cta",
                    category: "button_click",
                    label: "संकीर्तन बुक करें",
                    pagePath: "/",
                  })
                }
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-hindi font-bold py-3.5 px-6 rounded-xl transition-transform hover:scale-[1.03] shadow-lg shadow-orange-600/25 active:scale-95 text-sm md:text-base"
              >
                <FaCalendarCheck /> संकीर्तन बुक करें
              </Link>
              <Link
                href="/sankirtan#gallery"
                onClick={() =>
                  trackSankirtanClientEvent({
                    eventName: "homepage_gallery_cta",
                    category: "button_click",
                    label: "कार्यक्रम झलकियाँ",
                    pagePath: "/",
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white/80 dark:bg-white/5 hover:bg-orange-100/70 dark:hover:bg-orange-950/30 text-orange-700 dark:text-orange-300 font-hindi font-bold text-xs md:text-sm transition-colors"
              >
                कार्यक्रम झलकियाँ देखें
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* 5 Event Formats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SANKIRTAN_FORMATS.map((fmt, index) => (
          <ScrollReveal key={fmt.id} delay={index * 0.06} yOffset={24}>
            <div
              className={`h-full flex flex-col justify-between p-5 rounded-2xl border border-orange-100 dark:border-[#2a1d12] bg-gradient-to-br from-white to-orange-50/30 dark:from-[#110c08] dark:to-[#1a120b] hover:border-orange-300 dark:hover:border-orange-900/50 hover:shadow-md transition-all duration-300 group ${
                index === SANKIRTAN_FORMATS.length - 1 ? "md:col-span-2" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-orange-100/80 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200/50 dark:border-orange-900/40">
                    {fmt.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    {fmt.subtitle}
                  </span>
                </div>

                <h3
                  lang="hi"
                  className="font-hindi text-xl font-black text-gray-900 dark:text-gray-100 mb-1.5 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors"
                >
                  {fmt.title}
                </h3>

                <p
                  lang="hi"
                  className="font-hindi text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3.5"
                >
                  {fmt.description}
                </p>

                <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-4">
                  {fmt.highlights.map((item) => (
                    <span
                      key={item}
                      className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1"
                    >
                      <span className="text-orange-500">·</span> {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-orange-100/80 dark:border-[#2a1d12] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  संपूर्ण भारत में उपलब्ध
                </span>
                <Link
                  href={`/sankirtan?format=${fmt.id}#book`}
                  onClick={() =>
                    trackSankirtanClientEvent({
                      eventName: "format_select_click",
                      category: "format_select",
                      label: fmt.id,
                      pagePath: "/",
                      metadata: { title: fmt.title },
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-colors"
                >
                  यह चुनें{" "}
                  <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Past Events Photos & Videos Preview (only shown when media exists in DB) */}
      {featuredMedia.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3
              lang="hi"
              className="font-hindi text-lg md:text-xl font-black text-gray-900 dark:text-gray-100"
            >
              हमारे पूर्व आयोजनों की{" "}
              <span className="text-orange-600">झलकियाँ</span>
            </h3>
            <Link
              href="/sankirtan#gallery"
              onClick={() =>
                trackSankirtanClientEvent({
                  eventName: "homepage_more_media_click",
                  category: "button_click",
                  label: "सभी फोटो व वीडियो",
                  pagePath: "/",
                })
              }
              className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
            >
              सभी फोटो व वीडियो <FaArrowRight className="text-[10px]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {featuredMedia.map((item) => {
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
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveMedia(item);
                    trackSankirtanClientEvent({
                      eventName: "homepage_media_open",
                      category: "media_view",
                      label: item.title,
                      pagePath: "/",
                      metadata: {
                        mediaId: item.id,
                        mediaType: item.media_type,
                        eventType: item.event_type,
                      },
                    });
                  }}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-orange-100 dark:border-[#2a1d12] bg-orange-950/10 text-left cursor-pointer"
                >
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-orange-100 to-amber-50 dark:from-[#1a120b] dark:to-[#110c08] flex items-center justify-center">
                      <FaPlay className="text-orange-600 text-2xl" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {item.media_type === "video" && (
                    <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-orange-600/90 text-white flex items-center justify-center shadow-md">
                      <FaPlay className="text-[10px] ml-0.5" />
                    </div>
                  )}

                  <div className="absolute bottom-2.5 left-3 right-3">
                    <p
                      lang="hi"
                      className="font-hindi text-xs md:text-sm font-bold text-white line-clamp-1"
                    >
                      {item.title}
                    </p>
                    {item.city && (
                      <p className="text-[10.5px] text-orange-200 flex items-center gap-1 mt-0.5">
                        <FaMapMarkerAlt className="text-[9px]" /> {item.city}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Media Preview */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className="bg-white dark:bg-[#110c08] border border-orange-100 dark:border-[#2a1d12] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-orange-100 dark:border-[#2a1d12]">
              <div>
                <h4
                  lang="hi"
                  className="font-hindi font-bold text-gray-900 dark:text-gray-100"
                >
                  {activeMedia.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {getFormatTitleById(activeMedia.event_type)}
                  {activeMedia.city ? ` • ${activeMedia.city}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-600 dark:text-gray-300 cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              {activeMedia.media_type === "video" ? (
                extractYouTubeId(activeMedia.media_url) ? (
                  <iframe
                    className="w-full aspect-video"
                    src={`https://www.youtube.com/embed/${extractYouTubeId(
                      activeMedia.media_url,
                    )}?autoplay=1`}
                    title={activeMedia.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={activeMedia.media_url}
                    controls
                    autoPlay
                    className="w-full max-h-[70vh]"
                  />
                )
              ) : (
                <img
                  src={activeMedia.media_url}
                  alt={activeMedia.title}
                  className="w-full max-h-[70vh] object-contain"
                />
              )}
            </div>

            {activeMedia.description && (
              <p
                lang="hi"
                className="p-4 text-sm font-hindi text-gray-700 dark:text-gray-300"
              >
                {activeMedia.description}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
