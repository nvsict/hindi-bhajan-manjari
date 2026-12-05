"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaChevronDown,
  FaClock,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaMusic,
  FaPhoneAlt,
  FaPlay,
  FaShareAlt,
  FaShieldAlt,
  FaTimes,
  FaUsers,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import {
  MANDAL_ARRANGEMENT_INFO,
  MANDAL_SOCIAL_LINKS,
  SANKIRTAN_CITY_HUBS,
  SANKIRTAN_FAQS,
  SANKIRTAN_FORMATS,
  SANKIRTAN_TRUST_PILLARS,
  type SankirtanMediaItem,
  extractInstagramReelId,
  extractYouTubeId,
  getFormatTitleById,
  isVerticalVideoUrl,
} from "@/lib/sankirtanData";
import { trackSankirtanClientEvent } from "@/components/SankirtanShowcase";
import DevotionalDatePicker from "@/components/DevotionalDatePicker";
import VerticalReelsViewer from "@/components/VerticalReelsViewer";

const HERO_BG_SLIDES = [
  {
    src: "/images/sankirtan/raghvendradi_05.jpg",
    alt: "राघवेन्द्र ब्रजवासी जी एवं संपूर्ण सांगीतिक मंडली",
  },
  {
    src: "/images/sankirtan/raghvendradi_06.jpg",
    alt: "भव्य राधा नाम संकीर्तन प्रस्तुति",
  },
  {
    src: "/images/sankirtan/raghvendradi_10.jpg",
    alt: "पावन मंदिर प्रांगण भक्ति रस",
  },
  {
    src: "/images/sankirtan/raghvendradi_01.jpg",
    alt: "भव्य भजन संध्या गायन",
  },
];

const QUICK_CITIES = [
  "मथुरा / वृंदावन",
  "दिल्ली NCR",
  "जयपुर",
  "आगरा",
  "लखनऊ",
  "अन्य शहर",
];

function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export default function SankirtanPageClient({
  initialMedia,
  bookedDates = [],
}: {
  initialMedia: SankirtanMediaItem[];
  bookedDates?: string[];
}) {
  const searchParams = useSearchParams();
  const initialFormatParam = searchParams.get("format") || "radha-naam";
  const validFormat = SANKIRTAN_FORMATS.some((f) => f.id === initialFormatParam)
    ? initialFormatParam
    : "radha-naam";

  const [selectedFormat, setSelectedFormat] = useState<string>(validFormat);
  const [mediaFilter, setMediaFilter] = useState<"all" | "photo" | "video">(
    "all",
  );
  const [activeMedia, setActiveMedia] = useState<SankirtanMediaItem | null>(
    null,
  );
  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);
  const reelsStripRef = useRef<HTMLDivElement | null>(null);

  const scrollReelsStrip = (dir: -1 | 1) => {
    const el = reelsStripRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  };

  // 2-Step Guided Booking State
  const [step, setStep] = useState<1 | 2>(1);
  const [city, setCity] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [dateFlexible, setDateFlexible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [venueNotes, setVenueNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedDetails, setSubmittedDetails] = useState<{
    id: string;
    name: string;
    city: string;
    formatTitle: string;
  } | null>(null);

  const bookSectionRef = useRef<HTMLDivElement | null>(null);
  const todayISO = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [hideStickyBar, setHideStickyBar] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    const id = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_BG_SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    let bookVisible = false;
    let footerVisible = false;

    const update = () => setHideStickyBar(bookVisible || footerVisible);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === bookSectionRef.current) {
            bookVisible = entry.isIntersecting;
          } else if (entry.target.tagName.toLowerCase() === "footer") {
            footerVisible = entry.isIntersecting;
          }
        }
        update();
      },
      { threshold: 0.08 },
    );

    if (bookSectionRef.current) observer.observe(bookSectionRef.current);
    const footerEl = document.querySelector("footer");
    if (footerEl) observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    trackSankirtanClientEvent({
      eventName: "sankirtan_page_view",
      category: "page_view",
      label: validFormat,
      pagePath: "/sankirtan",
    });
  }, [validFormat]);

  const verticalMedia = useMemo(
    () =>
      initialMedia.filter(
        (m) => m.media_type === "video" && isVerticalVideoUrl(m.media_url),
      ),
    [initialMedia],
  );

  const galleryBaseMedia = useMemo(
    () =>
      initialMedia.filter(
        (m) => !(m.media_type === "video" && isVerticalVideoUrl(m.media_url)),
      ),
    [initialMedia],
  );

  const filteredMedia = useMemo(() => {
    if (mediaFilter === "all") return galleryBaseMedia;
    return galleryBaseMedia.filter((m) => m.media_type === mediaFilter);
  }, [galleryBaseMedia, mediaFilter]);

  const hasVideos = useMemo(
    () => galleryBaseMedia.some((m) => m.media_type === "video"),
    [galleryBaseMedia],
  );

  const cleanPhone = normalizePhoneDigits(phone);
  const isPhoneValid = /^[6-9]\d{9}$/.test(cleanPhone);

  const handleChooseFormat = (formatId: string, title: string) => {
    setSelectedFormat(formatId);
    setSubmittedDetails(null);
    trackSankirtanClientEvent({
      eventName: "format_select_click",
      category: "format_select",
      label: formatId,
      pagePath: "/sankirtan",
      metadata: { title },
    });
    bookSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNextStep = () => {
    setSubmitError(null);
    if (city.trim().length < 2) {
      setSubmitError("कृपया अपना शहर चुनें या लिखें।");
      return;
    }
    trackSankirtanClientEvent({
      eventName: "booking_step1_complete",
      category: "button_click",
      label: selectedFormat,
      pagePath: "/sankirtan",
      metadata: { city: city.trim() },
    });
    setStep(2);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (name.trim().length < 2) {
      setSubmitError("कृपया अपना नाम दर्ज करें।");
      return;
    }
    if (!isPhoneValid) {
      setSubmitError("कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/sankirtan/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: cleanPhone,
          city: city.trim(),
          eventDate: dateFlexible ? "तिथि तय नहीं (लचीली)" : eventDate,
          eventType: selectedFormat,
          venueNotes: venueNotes.trim(),
          source: "sankirtan_page",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setSubmitError(
          data.error || "अनुरोध भेजने में समस्या आई। कृपया पुनः प्रयास करें।",
        );
        return;
      }

      setSubmittedDetails({
        id: data.bookingId || "confirmed",
        name: name.trim(),
        city: city.trim(),
        formatTitle: getFormatTitleById(selectedFormat),
      });
      setName("");
      setPhone("");
      setCity("");
      setEventDate("");
      setVenueNotes("");
      setStep(1);
    } catch {
      setSubmitError("नेटवर्क त्रुटि। कृपया इंटरनेट जाँचें और पुनः प्रयास करें।");
    } finally {
      setSubmitting(false);
    }
  };

  const directWhatsappHref = `https://wa.me/${MANDAL_ARRANGEMENT_INFO.whatsappNumber}?text=${encodeURIComponent(
    `जय श्री राधे! मैं "${getFormatTitleById(selectedFormat)}" कार्यक्रम की बुकिंग के लिए संपर्क कर रहा हूँ।${city ? ` स्थान: ${city}` : ""}`,
  )}`;

  return (
    <div
      style={{ fontFamily: "var(--font-hind), sans-serif" }}
      className="bg-transparent pt-10 sm:pt-12 md:pt-16 pb-16 md:pb-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1180px] mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 hover:text-orange-700 mb-6"
        >
          <FaArrowLeft /> मुख्य पृष्ठ पर लौटें
        </Link>

        {/* Full-Bleed Crossfading Stage Background Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-orange-200/80 dark:border-[#2a1d12] bg-[#140802] shadow-xl mb-10 md:mb-12 min-h-[300px] sm:min-h-[340px] flex items-center">
          <div className="absolute inset-y-0 right-0 w-full md:w-[74%] h-full">
            {HERO_BG_SLIDES.map((slide, idx) => (
              <Image
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                fill
                priority={idx === 0}
                sizes="(max-width: 768px) 100vw, 74vw"
                className={`object-cover object-[50%_38%] -scale-x-100 transition-opacity duration-1000 ${
                  idx === heroSlideIdx ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#140802] from-25% via-[#140802]/85 via-45% to-transparent to-70%" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140802]/80 via-transparent to-transparent md:hidden" />

          <div className="relative z-10 w-full p-6 sm:p-8 lg:p-11">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-400/40 backdrop-blur-sm text-orange-200 font-bold text-xs mb-3.5">
                <FaUsers className="text-orange-400 shrink-0" />
                <span>{MANDAL_ARRANGEMENT_INFO.serviceArea}</span>
              </div>

              <h1
                lang="hi"
                className="text-3xl sm:text-4xl lg:text-[42px] font-black text-white leading-tight mb-3 drop-shadow"
              >
                पावन संकीर्तन एवं{" "}
                <span className="text-orange-400">भव्य भजन संध्या</span>
              </h1>

              <p
                lang="hi"
                className="text-sm sm:text-base text-orange-100/90 leading-relaxed mb-5 max-w-xl"
              >
                {MANDAL_ARRANGEMENT_INFO.body}
              </p>

              <div className="flex flex-wrap items-center gap-2 mb-6">
                {MANDAL_ARRANGEMENT_INFO.instruments.map((inst) => (
                  <span
                    key={inst}
                    className="px-3 py-1 rounded-full text-xs font-bold bg-white/15 backdrop-blur-sm border border-white/25 text-orange-100"
                  >
                    {inst}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    trackSankirtanClientEvent({
                      eventName: "sankirtan_hero_book_click",
                      category: "button_click",
                      label: "अभी बुक करें",
                      pagePath: "/sankirtan",
                    });
                    bookSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="h-11 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 cursor-pointer"
                >
                  <FaCalendarAlt /> 30 सेकंड में बुक करें
                </button>

                <a
                  href={directWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackSankirtanClientEvent({
                      eventName: "sankirtan_hero_whatsapp",
                      category: "whatsapp_click",
                      label: "Hero WhatsApp",
                      pagePath: "/sankirtan",
                    })
                  }
                  className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <FaWhatsapp className="text-base" /> WhatsApp
                </a>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `🙏 राधे-राधे! राघवेन्द्र ब्रजवासी जी एवं संपूर्ण मंडली के साथ पावन संकीर्तन / भजन संध्या बुक करने के लिए यह विवरण देखें:\nhttps://www.hindibhajanmanjari.com/sankirtan`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackSankirtanClientEvent({
                      eventName: "sankirtan_family_share_click",
                      category: "button_click",
                      label: "Family WhatsApp Share",
                      pagePath: "/sankirtan",
                    })
                  }
                  className="h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-sm text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <FaShareAlt className="text-xs" /> परिवार / कमिटी को शेयर करें
                </a>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 right-5 z-10 flex items-center gap-1.5">
            {HERO_BG_SLIDES.map((s, idx) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setHeroSlideIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === heroSlideIdx ? "w-5 bg-orange-400" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Main 2-Column Booking + Formats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* LEFT: 2-Step Guided Booking Form */}
          <div
            id="book"
            ref={bookSectionRef}
            className="lg:col-span-5 lg:sticky lg:top-24 z-30 scroll-mt-28 rounded-3xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#110c08] p-5 sm:p-7 shadow-xl shadow-orange-950/5"
          >
            {/* Progress Bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs font-bold text-orange-600 dark:text-orange-400 mb-2">
                <span>
                  {submittedDetails
                    ? "अनुरोध पूर्ण हुआ"
                    : `चरण ${step} / 2 — ${step === 1 ? "कार्यक्रम व शहर" : "संपर्क विवरण"}`}
                </span>
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <FaClock className="text-[11px]" /> 30 सेकंड
                </span>
              </div>
              <div className="w-full h-1.5 bg-orange-100 dark:bg-[#2a1d12] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-300"
                  style={{
                    width: submittedDetails
                      ? "100%"
                      : step === 1
                        ? "50%"
                        : "100%",
                  }}
                />
              </div>
            </div>

            {submittedDetails ? (
              <div className="py-4 text-center space-y-4">
                <FaCheckCircle className="mx-auto text-5xl text-emerald-500" />
                <div>
                  <h2
                    lang="hi"
                    className="text-2xl font-black text-gray-900 dark:text-gray-100"
                  >
                    राधे-राधे {submittedDetails.name} जी!
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                    <strong>{submittedDetails.formatTitle}</strong> (
                    {submittedDetails.city}) के लिए आपका बुकिंग अनुरोध प्राप्त हो
                    गया है। हमारी टीम शीघ्र ही आपसे संपर्क करेगी।
                  </p>
                </div>

                <a
                  href={`https://wa.me/${MANDAL_ARRANGEMENT_INFO.whatsappNumber}?text=${encodeURIComponent(
                    `राधे-राधे! मैंने अभी वेबसाइट पर बुकिंग अनुरोध भेजा है।\nनाम: ${submittedDetails.name}\nकार्यक्रम: ${submittedDetails.formatTitle}\nशहर: ${submittedDetails.city}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackSankirtanClientEvent({
                      eventName: "post_booking_whatsapp",
                      category: "whatsapp_click",
                      label: submittedDetails.formatTitle,
                      pagePath: "/sankirtan",
                    })
                  }
                  className="w-full h-12 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md"
                >
                  <FaWhatsapp className="text-lg" /> WhatsApp पर तुरंत पुष्टि करें
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedDetails(null)}
                  className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
                >
                  एक और कार्यक्रम बुक करें
                </button>
              </div>
            ) : step === 1 ? (
              <div className="space-y-4">
                <h2
                  lang="hi"
                  className="text-xl font-black text-gray-900 dark:text-gray-100"
                >
                  अपना कार्यक्रम <span className="text-orange-600">चुनें</span>
                </h2>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-2">
                    1. आयोजन स्वरूप
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {SANKIRTAN_FORMATS.map((f) => {
                      const active = selectedFormat === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setSelectedFormat(f.id)}
                          className={`text-left h-11 px-4 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                            active
                              ? "border-orange-500 bg-orange-50 dark:bg-orange-950/35 text-orange-700 dark:text-orange-300 shadow-sm"
                              : "border-orange-100 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] text-gray-700 dark:text-gray-300 hover:border-orange-300"
                          }`}
                        >
                          <span className="truncate pr-2">{f.title}</span>
                          {active && (
                            <FaCheckCircle className="text-orange-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-2">
                    2. शहर / स्थान (संपूर्ण भारत) *
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {QUICK_CITIES.map((c) => {
                      const isOther = c === "अन्य शहर";
                      const active = !isOther && city === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCity(isOther ? "" : c)}
                          className={`h-8 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            active
                              ? "bg-orange-600 text-white border-orange-600"
                              : "bg-orange-50/70 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-orange-100 dark:border-[#2a1d12] hover:border-orange-300"
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="शहर व राज्य लिखें (जैसे: जयपुर, राजस्थान)"
                    className="w-full h-12 px-4 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <DevotionalDatePicker
                  label="3. संभावित तिथि"
                  value={eventDate}
                  onChange={setEventDate}
                  blockedDates={bookedDates}
                  isFlexible={dateFlexible}
                  onToggleFlexible={setDateFlexible}
                  minDate={todayISO}
                />

                {submitError && (
                  <p className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 rounded-xl px-4 py-2.5">
                    {submitError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  आगे बढ़ें (केवल नाम व नंबर){" "}
                  <FaArrowRight className="text-xs" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2
                    lang="hi"
                    className="text-xl font-black text-gray-900 dark:text-gray-100"
                  >
                    संपर्क <span className="text-orange-600">विवरण</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitError(null);
                      setStep(1);
                    }}
                    className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
                  >
                    ← बदलें
                  </button>
                </div>

                <div className="px-4 py-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-[#2a1d12] text-xs text-gray-800 dark:text-gray-200">
                  <strong>{getFormatTitleById(selectedFormat)}</strong> • {city}
                  {eventDate && !dateFlexible ? ` • ${eventDate}` : ""}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">
                    आपका शुभ नाम *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="जैसे: पं. राजेश शर्मा"
                    className="w-full h-12 px-4 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-gray-600 dark:text-gray-400">
                      मोबाइल / WhatsApp नंबर *
                    </label>
                    {isPhoneValid && (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <FaCheckCircle /> मान्य नंबर
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10 अंकों का मोबाइल नंबर"
                    className="w-full h-12 px-4 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">
                    विशेष जानकारी (वैकल्पिक)
                  </label>
                  <textarea
                    rows={2}
                    value={venueNotes}
                    onChange={(e) => setVenueNotes(e.target.value)}
                    placeholder="घर, मंदिर, बैंक्वेट हॉल या अन्य विवरण..."
                    className="w-full px-4 py-3 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {submitError && (
                  <p className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 rounded-xl px-4 py-2.5">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm shadow-lg shadow-orange-600/25 cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? "अनुरोध भेजा जा रहा है..."
                    : "निःशुल्क बुकिंग अनुरोध भेजें →"}
                </button>

                <p className="text-xs text-gray-500 dark:text-gray-400 text-center flex items-center justify-center gap-1.5">
                  <FaShieldAlt className="text-emerald-500" /> कोई अग्रिम शुल्क
                  नहीं — सीधे मंडली से संवाद
                </p>
              </form>
            )}
          </div>

          {/* RIGHT: 5 Event Formats Detail Cards */}
          <div className="lg:col-span-7 space-y-4">
            <div className="border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-2">
              <h2
                lang="hi"
                className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
              >
                आयोजन <span className="text-orange-600">स्वरूप</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                किसी भी कार्ड पर &ldquo;यह चुनें&rdquo; दबाएँ और 30 सेकंड में
                बुकिंग पूरी करें
              </p>
            </div>

            {SANKIRTAN_FORMATS.map((fmt) => {
              const isSelected = selectedFormat === fmt.id;
              return (
                <div
                  key={fmt.id}
                  className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                    isSelected
                      ? "border-orange-500 bg-orange-50/70 dark:bg-orange-950/25 shadow-md"
                      : "border-orange-100 dark:border-[#2a1d12] bg-white dark:bg-[#110c08] hover:border-orange-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300">
                      {fmt.badge}
                    </span>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      {fmt.subtitle}
                    </span>
                  </div>

                  <h3
                    lang="hi"
                    className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100 mb-1.5"
                  >
                    {fmt.title}
                  </h3>

                  <p
                    lang="hi"
                    className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4"
                  >
                    {fmt.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-orange-100/80 dark:border-[#2a1d12]">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {fmt.highlights.map((h) => (
                        <span
                          key={h}
                          className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                        >
                          <span className="text-orange-500">·</span> {h}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleChooseFormat(fmt.id, fmt.title)}
                      className={`h-10 px-4 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-orange-600 text-white"
                          : "bg-orange-50 dark:bg-white/5 text-orange-700 dark:text-orange-300 hover:bg-orange-600 hover:text-white border border-orange-200 dark:border-[#2a1d12]"
                      }`}
                    >
                      {isSelected ? "चयनित ✓" : "यह चुनें →"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vertical Reels & YouTube Shorts (9:16 Responsive Snap Shelf) */}
        {verticalMedia.length > 0 && (
          <div id="reels" className="scroll-mt-24 mb-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                  <FaPlay className="text-[10px]" /> Instagram Reels & YouTube Shorts
                </div>
                <h2
                  lang="hi"
                  className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
                >
                  संकीर्तन <span className="text-orange-600">रील्स एवं शॉर्ट्स</span>
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  मंच की भावपूर्ण प्रस्तुतियाँ सीधे देखें — टैप करके फुल-स्क्रीन व्यूअर में चलाएँ
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 mr-1">
                  <button
                    type="button"
                    onClick={() => scrollReelsStrip(-1)}
                    aria-label="बाएँ स्क्रॉल करें"
                    className="w-9 h-9 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#1a130c] text-gray-700 dark:text-gray-200 hover:border-orange-500 hover:text-orange-600 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaArrowLeft className="text-xs" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollReelsStrip(1)}
                    aria-label="दाएँ स्क्रॉल करें"
                    className="w-9 h-9 rounded-xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#1a130c] text-gray-700 dark:text-gray-200 hover:border-orange-500 hover:text-orange-600 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaArrowRight className="text-xs" />
                  </button>
                </div>
                <a
                  href={MANDAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3.5 rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-900/40 text-pink-700 dark:text-pink-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-pink-100 transition-colors"
                >
                  <FaInstagram /> Instagram
                </a>
                <a
                  href={MANDAL_SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-red-100 transition-colors"
                >
                  <FaYoutube /> YouTube
                </a>
              </div>
            </div>

            <div
              ref={reelsStripRef}
              className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {verticalMedia.map((item, idx) => {
                const ytId = extractYouTubeId(item.media_url);
                const igId = extractInstagramReelId(item.media_url);
                const thumb =
                  item.thumbnail_url ||
                  (ytId
                    ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`
                    : "/images/sankirtan/raghvendradi_06.jpg");

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveReelIndex(idx);
                      trackSankirtanClientEvent({
                        eventName: "vertical_reel_open",
                        category: "media_view",
                        label: item.title,
                        pagePath: "/sankirtan",
                        metadata: {
                          mediaId: item.id,
                          platform: igId ? "instagram" : ytId ? "youtube" : "video",
                        },
                      });
                    }}
                    className="group relative w-[43%] min-w-[144px] sm:w-[30%] md:w-[23%] lg:w-[18.4%] shrink-0 snap-start aspect-[9/16] rounded-2xl overflow-hidden border border-orange-200/80 dark:border-[#2a1d12] bg-stone-900 text-left cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    <img
                      src={thumb}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        if (ytId && !e.currentTarget.src.includes("hqdefault.jpg")) {
                          e.currentTarget.src = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
                        }
                      }}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/25" />

                    {/* Platform Badge */}
                    <div className="absolute top-2.5 left-2.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white backdrop-blur-sm ${
                          igId
                            ? "bg-gradient-to-r from-pink-600/90 to-rose-600/90"
                            : "bg-red-600/90"
                        }`}
                      >
                        {igId ? (
                          <>
                            <FaInstagram className="text-[10px]" /> Reel
                          </>
                        ) : (
                          <>
                            <FaYoutube className="text-[10px]" /> Shorts
                          </>
                        )}
                      </span>
                    </div>

                    {/* Center Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white flex items-center justify-center group-hover:scale-110 group-hover:bg-orange-600 group-hover:border-orange-500 transition-all shadow-lg">
                        <FaPlay className="text-sm ml-0.5" />
                      </div>
                    </div>

                    {/* Bottom Caption */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <h3
                        lang="hi"
                        className="text-xs font-bold text-white line-clamp-2 leading-snug"
                      >
                        {item.title}
                      </h3>
                      {item.city && (
                        <p className="text-[10px] text-orange-200 flex items-center gap-1 mt-1 truncate">
                          <FaMapMarkerAlt className="text-[9px] shrink-0" />
                          {item.city}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Events Gallery */}
        <div id="gallery" className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-6">
            <div>
              <h2
                lang="hi"
                className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
              >
                पूर्व आयोजनों की{" "}
                <span className="text-orange-600">झलकियाँ</span>
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                राघवेन्द्र ब्रजवासी जी एवं मंडली के जीवंत संकीर्तन क्षण
              </p>
            </div>

            {hasVideos && (
              <div className="flex items-center gap-2">
                {[
                  { id: "all", label: `सभी (${galleryBaseMedia.length})` },
                  {
                    id: "photo",
                    label: `फोटो (${galleryBaseMedia.filter((m) => m.media_type === "photo").length})`,
                  },
                  {
                    id: "video",
                    label: `वीडियो (${galleryBaseMedia.filter((m) => m.media_type === "video").length})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMediaFilter(tab.id as any);
                      trackSankirtanClientEvent({
                        eventName: "gallery_filter_click",
                        category: "button_click",
                        label: tab.id,
                        pagePath: "/sankirtan",
                      });
                    }}
                    className={`h-9 px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      mediaFilter === tab.id
                        ? "bg-orange-600 text-white"
                        : "bg-orange-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 border border-orange-100 dark:border-[#2a1d12]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((item) => {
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
                      eventName: "gallery_media_open",
                      category: "media_view",
                      label: item.title,
                      pagePath: "/sankirtan",
                      metadata: {
                        mediaId: item.id,
                        mediaType: item.media_type,
                        eventType: item.event_type,
                      },
                    });
                  }}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-orange-100 dark:border-[#2a1d12] bg-black/5 text-left cursor-pointer"
                >
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-orange-950/20 flex items-center justify-center">
                      <FaMusic className="text-orange-600 text-3xl" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  {item.media_type === "video" && (
                    <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg">
                      <FaPlay className="text-xs ml-0.5" />
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-600/90 text-white mb-1">
                      {getFormatTitleById(item.event_type)}
                    </span>
                    <h3
                      lang="hi"
                      className="text-sm font-bold text-white line-clamp-1"
                    >
                      {item.title}
                    </h3>
                    {(item.city || item.event_date) && (
                      <p className="text-xs text-orange-200 flex items-center gap-1.5 mt-0.5">
                        {item.city && (
                          <span className="flex items-center gap-1">
                            <FaMapMarkerAlt className="text-[10px]" />{" "}
                            {item.city}
                          </span>
                        )}
                        {item.event_date && <span>• {item.event_date}</span>}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trust Pillars: Why Book Raghvendra Brijwasi ji */}
        <div className="mt-16">
          <div className="border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-6">
            <h2
              lang="hi"
              className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
            >
              हमारी <span className="text-orange-600">विशेषताएँ</span>
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              हर उत्सव को भक्तिभाव, मर्यादा और संगीत की मधुरता से अविस्मरणीय बनाने का संकल्प
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SANKIRTAN_TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="p-5 rounded-2xl border border-orange-100 dark:border-[#2a1d12] bg-gradient-to-br from-white to-orange-50/30 dark:from-[#110c08] dark:to-[#1a120b]"
              >
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950/50 text-orange-600 flex items-center justify-center mb-3">
                  <FaCheckCircle />
                </div>
                <h3
                  lang="hi"
                  className="text-base font-black text-gray-900 dark:text-gray-100 mb-1.5"
                >
                  {pillar.title}
                </h3>
                <p
                  lang="hi"
                  className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed"
                >
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Official Social Media Profiles */}
        <div className="mt-12 rounded-3xl border border-orange-200 dark:border-[#2a1d12] bg-gradient-to-r from-orange-50 to-amber-50 dark:from-[#110c08] dark:to-[#1a120b] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2
              lang="hi"
              className="text-xl md:text-2xl font-black text-gray-900 dark:text-gray-100 mb-1"
            >
              राघवेन्द्र ब्रजवासी जी से{" "}
              <span className="text-orange-600">सोशल मीडिया पर जुड़ें</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              नए भजन, लाइव संकीर्तन क्लिप्स और आगामी कार्यक्रमों की झलकियाँ देखें
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={MANDAL_SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackSankirtanClientEvent({
                  eventName: "social_youtube_click",
                  category: "button_click",
                  label: "YouTube Channel",
                  pagePath: "/sankirtan",
                })
              }
              className="h-11 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <FaYoutube className="text-base" /> YouTube
            </a>
            <a
              href={MANDAL_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackSankirtanClientEvent({
                  eventName: "social_instagram_click",
                  category: "button_click",
                  label: "Instagram Profile",
                  pagePath: "/sankirtan",
                })
              }
              className="h-11 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <FaInstagram className="text-base" /> Instagram
            </a>
            <a
              href={MANDAL_SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackSankirtanClientEvent({
                  eventName: "social_facebook_click",
                  category: "button_click",
                  label: "Facebook Page",
                  pagePath: "/sankirtan",
                })
              }
              className="h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <FaFacebookF className="text-sm" /> Facebook
            </a>
          </div>
        </div>

        {/* City Service Highlights — Pan-India Local SEO & Quick Select */}
        <section id="cities" className="mt-14 scroll-mt-24" aria-label="प्रमुख सेवा क्षेत्र">
          <div className="border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                <FaMapMarkerAlt className="text-xs" /> संपूर्ण भारत में सेवा उपलब्ध (All India)
              </div>
              <h2
                lang="hi"
                className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
              >
                प्रमुख <span className="text-orange-600">सेवा क्षेत्र</span>
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                अपना शहर चुनें और सीधे बुकिंग फॉर्म पर पहुँचें — वृंदावन से संपूर्ण भारत तक सेवा
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SANKIRTAN_CITY_HUBS.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  setCity(hub.cityValue);
                  setStep(1);
                  setSubmittedDetails(null);
                  trackSankirtanClientEvent({
                    eventName: "city_hub_select",
                    category: "button_click",
                    label: hub.cityHi,
                    pagePath: "/sankirtan",
                    metadata: { cityValue: hub.cityValue },
                  });
                  bookSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group text-left rounded-2xl border border-orange-100 dark:border-[#2a1d12] bg-white dark:bg-[#1a130c] p-4 hover:border-orange-300 dark:hover:border-orange-700/60 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3
                    lang="hi"
                    className="font-black text-base text-gray-900 dark:text-gray-100 group-hover:text-orange-600 transition-colors flex items-center gap-1.5"
                  >
                    <FaMapMarkerAlt className="text-orange-600 text-xs shrink-0" />
                    {hub.cityHi}
                  </h3>
                  <FaArrowRight className="text-xs text-orange-400 group-hover:translate-x-0.5 group-hover:text-orange-600 transition-all shrink-0" />
                </div>
                <p
                  lang="hi"
                  className="text-xs font-semibold text-orange-700 dark:text-orange-300 mb-1"
                >
                  {hub.regionLabel}
                </p>
                <p
                  lang="hi"
                  className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-1.5"
                >
                  {hub.serviceHighlight}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">
                  {hub.seoSubtitle}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* FAQ Section (Matches FAQPage JSON-LD Schema) */}
        <div className="mt-14">
          <div className="border-b border-orange-100 dark:border-[#2a1d12] pb-3 mb-6">
            <h2
              lang="hi"
              className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100"
            >
              बुकिंग से जुड़े{" "}
              <span className="text-orange-600">सामान्य प्रश्न (FAQ)</span>
            </h2>
          </div>

          <div className="space-y-3">
            {SANKIRTAN_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-orange-100 dark:border-[#2a1d12] bg-white dark:bg-[#110c08] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-gray-900 dark:text-gray-100 cursor-pointer"
                  >
                    <span lang="hi">{item.q}</span>
                    <FaChevronDown
                      className={`text-orange-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      lang="hi"
                      className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-orange-50 dark:border-[#2a1d12] pt-3"
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Bar (auto-hides when #book or Footer is visible) */}
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#110c08]/95 backdrop-blur-md border-t border-orange-200 dark:border-[#2a1d12] px-4 py-2.5 flex items-center gap-2.5 shadow-2xl transition-transform duration-300 ${
          hideStickyBar ? "translate-y-full pointer-events-none" : "translate-y-0"
        }`}
      >
        <button
          type="button"
          onClick={() =>
            bookSectionRef.current?.scrollIntoView({ behavior: "smooth" })
          }
          className="flex-1 h-11 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <FaCalendarAlt /> अभी बुक करें
        </button>
        <a
          href={directWhatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackSankirtanClientEvent({
              eventName: "mobile_sticky_whatsapp",
              category: "whatsapp_click",
              label: "Sticky WhatsApp",
              pagePath: "/sankirtan",
            })
          }
          className="h-11 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-1.5"
        >
          <FaWhatsapp className="text-lg" /> WhatsApp
        </a>
        <a
          href={`tel:+${MANDAL_ARRANGEMENT_INFO.whatsappNumber}`}
          className="h-11 w-11 rounded-xl bg-orange-100 dark:bg-white/10 text-orange-700 dark:text-orange-300 flex items-center justify-center"
          aria-label="कॉल करें"
        >
          <FaPhoneAlt />
        </a>
      </div>

      {/* Custom Full-Fledged Vertical Reels & Shorts Viewer */}
      {activeReelIndex !== null && verticalMedia[activeReelIndex] && (
        <VerticalReelsViewer
          items={verticalMedia}
          activeIndex={activeReelIndex}
          onChangeIndex={(nextIdx) => setActiveReelIndex(nextIdx)}
          onClose={() => setActiveReelIndex(null)}
          onBookFormat={(eventType, title) => {
            setActiveReelIndex(null);
            handleChooseFormat(eventType, title);
          }}
        />
      )}

      {/* Lightbox Modal */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className={`bg-white dark:bg-[#110c08] border border-orange-100 dark:border-[#2a1d12] rounded-3xl w-full overflow-hidden shadow-2xl ${
              isVerticalVideoUrl(activeMedia.media_url)
                ? "max-w-[390px]"
                : "max-w-2xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-orange-100 dark:border-[#2a1d12]">
              <div className="min-w-0 pr-2">
                <h4
                  lang="hi"
                  className="font-bold text-gray-900 dark:text-gray-100 truncate"
                >
                  {activeMedia.title}
                </h4>
                <p className="text-xs text-gray-500">
                  {getFormatTitleById(activeMedia.event_type)}
                  {activeMedia.city ? ` • ${activeMedia.city}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-600 dark:text-gray-300 cursor-pointer shrink-0"
              >
                <FaTimes />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              {activeMedia.media_type === "video" ? (
                extractInstagramReelId(activeMedia.media_url) ? (
                  <iframe
                    className="w-full aspect-[9/16] max-h-[72vh]"
                    src={`https://www.instagram.com/reel/${extractInstagramReelId(
                      activeMedia.media_url,
                    )}/embed/`}
                    title={activeMedia.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : extractYouTubeId(activeMedia.media_url) ? (
                  <iframe
                    className={`w-full ${
                      isVerticalVideoUrl(activeMedia.media_url)
                        ? "aspect-[9/16] max-h-[72vh]"
                        : "aspect-video"
                    }`}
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
                    className="w-full max-h-[72vh]"
                  />
                )
              ) : (
                <img
                  src={activeMedia.media_url}
                  alt={activeMedia.title}
                  className="w-full max-h-[72vh] object-contain"
                />
              )}
            </div>
            {(activeMedia.description || activeMedia.media_type === "video") && (
              <div className="p-4 flex items-center justify-between gap-3 flex-wrap">
                {activeMedia.description && (
                  <p
                    lang="hi"
                    className="text-sm text-gray-700 dark:text-gray-300 flex-1"
                  >
                    {activeMedia.description}
                  </p>
                )}
                {activeMedia.media_type === "video" && (
                  <a
                    href={activeMedia.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 shrink-0"
                  >
                    मूल लिंक पर खोलें <FaArrowRight className="text-[10px]" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
