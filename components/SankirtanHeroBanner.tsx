"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaImages,
  FaMapMarkerAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { MANDAL_ARRANGEMENT_INFO } from "@/lib/sankirtanData";
import { trackSankirtanClientEvent } from "./SankirtanShowcase";

const COVER_SLIDES = [
  {
    src: "/images/sankirtan/raghvendradi_05.jpg",
    alt: "राघवेन्द्र ब्रजवासी जी एवं संपूर्ण सांगीतिक मंडली",
    pos: "object-[25%_18%] md:object-[20%_18%]",
  },
  {
    src: "/images/sankirtan/raghvendradi_06.jpg",
    alt: "भव्य राधा नाम संकीर्तन प्रस्तुति",
    pos: "object-[25%_16%] md:object-[18%_16%]",
  },
  {
    src: "/images/sankirtan/raghvendradi_01.jpg",
    alt: "भव्य भजन संध्या गायन",
    pos: "object-[25%_18%] md:object-[20%_18%]",
  },
];

/**
 * Broad YouTube-cover style promotional banner placed directly beneath Hero.
 * Crossfades real stage & mandal photographs in the background with a directional
 * left scrim so copy stays crisp while the artist & stage remain visible on the right.
 */
export default function SankirtanHeroBanner() {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % COVER_SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const whatsappUrl = `https://wa.me/${MANDAL_ARRANGEMENT_INFO.whatsappNumber}?text=${encodeURIComponent(
    "जय श्री राधे! मैं संकीर्तन / भजन संध्या कार्यक्रम की बुकिंग हेतु जानकारी चाहता हूँ।",
  )}`;

  return (
    <section
      aria-label="संकीर्तन एवं भजन संध्या बुकिंग बैनर"
      style={{ fontFamily: "var(--font-hind), sans-serif" }}
      className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-orange-200/80 dark:border-[#2a1d12] bg-[#140802] shadow-xl shadow-orange-950/15 min-h-[250px] md:min-h-[295px] flex items-center group">
        {/* Crossfading Full-Bleed Stage Background */}
        <div className="absolute inset-y-0 right-0 w-full md:w-[74%] h-full">
          {COVER_SLIDES.map((slide, idx) => (
            <Image
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              fill
              priority={idx === 0}
              sizes="(max-width: 768px) 100vw, 74vw"
              className={`object-cover object-[50%_38%] -scale-x-100 transition-opacity duration-1000 ${
                idx === slideIdx ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        {/* Directional Scrim: protects left text, keeps right stage bright & clear */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#140802] from-25% via-[#140802]/85 via-45% to-transparent to-70%" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140802]/75 via-transparent to-transparent md:hidden" />

        {/* Content */}
        <div className="relative z-10 w-full p-6 sm:p-8 md:p-10 flex flex-col justify-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-400/40 backdrop-blur-sm text-orange-200 font-hindi text-xs font-bold mb-3">
              <FaMapMarkerAlt className="text-orange-400 shrink-0" />
              <span>संपूर्ण भारत में सेवा • All India Booking</span>
            </div>

            <h2
              lang="hi"
              className="font-hindi text-2xl sm:text-3xl md:text-[34px] font-black text-white leading-snug tracking-tight mb-2.5 drop-shadow"
            >
              राधा नाम संकीर्तन एवं{" "}
              <span className="text-orange-400">भव्य भजन संध्या</span>
            </h2>

            <p
              lang="hi"
              className="font-hindi text-sm sm:text-[15px] text-orange-100/90 leading-relaxed mb-6"
            >
              राघवेन्द्र ब्रजवासी जी एवं संपूर्ण सांगीतिक मंडली (हारमोनियम, ढोलक,
              तबला, पैड व कोरस) — पारिवारिक उत्सव, मंदिर महोत्सव व सत्संग हेतु।
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/sankirtan#book"
                onClick={() =>
                  trackSankirtanClientEvent({
                    eventName: "cover_banner_book_click",
                    category: "button_click",
                    label: "संकीर्तन बुक करें",
                    pagePath: "/",
                  })
                }
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-hindi font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-transform hover:scale-[1.02] active:scale-95"
              >
                <FaCalendarCheck />
                <span>संकीर्तन बुक करें</span>
                <FaArrowRight className="text-xs" />
              </Link>

              <Link
                href="/sankirtan#gallery"
                onClick={() =>
                  trackSankirtanClientEvent({
                    eventName: "cover_banner_gallery_click",
                    category: "button_click",
                    label: "पूर्व कार्यक्रम झलकियाँ",
                    pagePath: "/",
                  })
                }
                className="h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm text-white font-hindi font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FaImages className="text-orange-300" />
                <span>झलकियाँ देखें</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackSankirtanClientEvent({
                    eventName: "cover_banner_whatsapp_click",
                    category: "whatsapp_click",
                    label: "WhatsApp Direct",
                    pagePath: "/",
                  })
                }
                aria-label="WhatsApp पर संपर्क करें"
                className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-hindi font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors shadow-md"
              >
                <FaWhatsapp className="text-base" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Subtle Slide Dots */}
        <div className="absolute bottom-4 right-5 z-10 flex items-center gap-1.5">
          {COVER_SLIDES.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? "w-5 bg-orange-400" : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
