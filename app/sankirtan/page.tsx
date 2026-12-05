import { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/utils/supabase";
import SankirtanPageClient from "./SankirtanPageClient";
import {
  DEFAULT_SANKIRTAN_MEDIA,
  MANDAL_SOCIAL_LINKS,
  SANKIRTAN_FAQS,
  SANKIRTAN_FORMATS,
  type SankirtanMediaItem,
} from "@/lib/sankirtanData";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.hindibhajanmanjari.com";
const pageUrl = `${siteUrl}/sankirtan`;
const seoTitle =
  "संकीर्तन एवं भजन संध्या बुकिंग | राघवेन्द्र ब्रजवासी जी (All India) | Hindi Bhajan Manjari";
const seoDesc =
  "राघवेन्द्र ब्रजवासी जी एवं संपूर्ण सांगीतिक मंडली के साथ राधा नाम संकीर्तन, भव्य भजन संध्या, विवाह संकीर्तन, माता का जागरण व सुंदरकांड पाठ बुक करें — संपूर्ण भारत में सेवा उपलब्ध।";
const ogTitle = "संकीर्तन एवं भजन संध्या बुकिंग — राघवेन्द्र ब्रजवासी जी";
const ogDesc =
  "संपूर्ण भारत में राधा नाम संकीर्तन, भजन संध्या व सुंदरकांड पाठ बुक करें। 30 सेकंड में तिथि जाँचें 🙏";
const ogImageUrl = `${pageUrl}/opengraph-image`;

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDesc,
  keywords: [
    "संकीर्तन बुकिंग",
    "भजन संध्या बुकिंग",
    "राधा नाम संकीर्तन मंडल",
    "राघवेन्द्र ब्रजवासी",
    "सुंदरकांड पाठ मंडल",
    "माता की चौकी बुकिंग",
    "विवाह संकीर्तन",
    "Bhajan Sandhya Booking India",
    "Radha Naam Sankirtan Vrindavan",
    "Raghvendra Brijwasi Booking",
  ],
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: ogTitle,
    description: ogDesc,
    url: pageUrl,
    siteName: "Hindi Bhajan Manjari",
    type: "website",
    locale: "hi_IN",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "राघवेन्द्र ब्रजवासी जी — भव्य संकीर्तन एवं भजन संध्या बुकिंग (All India)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description: ogDesc,
    images: [
      {
        url: ogImageUrl,
        alt: "राघवेन्द्र ब्रजवासी जी — भव्य संकीर्तन एवं भजन संध्या बुकिंग (All India)",
      },
    ],
  },
};

export default async function SankirtanPage() {
  let media: SankirtanMediaItem[] = [];
  const bookedDateSet = new Set<string>();

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const serverSb =
      supabaseUrl && serviceRoleKey
        ? createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          })
        : supabase;

    const [mediaRes, blockedRes, confirmedRes] = await Promise.all([
      supabase
        .from("sankirtan_media")
        .select("*")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(60),
      serverSb.from("sankirtan_blocked_dates").select("date_iso"),
      serverSb
        .from("sankirtan_bookings")
        .select("event_date")
        .eq("status", "confirmed"),
    ]);

    if (!mediaRes.error && Array.isArray(mediaRes.data) && mediaRes.data.length > 0) {
      const dbMedia = mediaRes.data as SankirtanMediaItem[];
      const hasPhotosInDb = dbMedia.some((m) => m.media_type === "photo");
      media = hasPhotosInDb ? dbMedia : [...dbMedia, ...DEFAULT_SANKIRTAN_MEDIA];
    } else {
      media = DEFAULT_SANKIRTAN_MEDIA;
    }

    for (const row of blockedRes.data || []) {
      if (row?.date_iso && /^\d{4}-\d{2}-\d{2}$/.test(row.date_iso)) {
        bookedDateSet.add(row.date_iso);
      }
    }
    for (const row of confirmedRes.data || []) {
      if (row?.event_date && /^\d{4}-\d{2}-\d{2}$/.test(row.event_date)) {
        bookedDateSet.add(row.event_date);
      }
    }
  } catch {
    media = DEFAULT_SANKIRTAN_MEDIA;
  }

  const bookedDates = Array.from(bookedDateSet);

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "संकीर्तन एवं भजन संध्या बुकिंग",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "MusicGroup",
        "@id": `${pageUrl}#mandal`,
        name: "राघवेन्द्र ब्रजवासी संकीर्तन मंडली (Raghvendra Brijwasi)",
        url: pageUrl,
        telephone: "+91-9548638761",
        image: [
          ogImageUrl,
          `${siteUrl}/images/sankirtan/raghvendradi_05.jpg`,
          `${siteUrl}/images/sankirtan/raghvendradi_06.jpg`,
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Vrindavan",
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
        genre: ["Devotional", "Bhajan", "Sankirtan", "Kirtan"],
        sameAs: [
          MANDAL_SOCIAL_LINKS.youtube,
          MANDAL_SOCIAL_LINKS.instagram,
          MANDAL_SOCIAL_LINKS.facebook,
        ],
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: "राधा नाम संकीर्तन एवं भव्य भजन संध्या बुकिंग",
        serviceType: "Devotional Sankirtan & Bhajan Sandhya Booking",
        description: seoDesc,
        provider: { "@id": `${pageUrl}#mandal` },
        areaServed: [
          { "@type": "City", name: "Delhi NCR" },
          { "@type": "City", name: "Vrindavan" },
          { "@type": "City", name: "Mathura" },
          { "@type": "City", name: "Jaipur" },
          { "@type": "City", name: "Lucknow" },
          { "@type": "City", name: "Kanpur" },
          { "@type": "City", name: "Indore" },
          { "@type": "City", name: "Mumbai" },
          { "@type": "Country", name: "India" },
        ],
        url: pageUrl,
        potentialAction: {
          "@type": "ReserveAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${pageUrl}#book`,
            actionPlatform: [
              "http://schema.org/DesktopWebPlatform",
              "http://schema.org/MobileWebPlatform",
            ],
          },
          result: {
            "@type": "Reservation",
            name: "संकीर्तन बुकिंग अनुरोध",
          },
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "आयोजन स्वरूप",
          itemListElement: SANKIRTAN_FORMATS.map((f) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: f.title,
              description: f.description,
            },
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: SANKIRTAN_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
      />
      <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
        <SankirtanPageClient initialMedia={media} bookedDates={bookedDates} />
      </Suspense>
    </>
  );
}
