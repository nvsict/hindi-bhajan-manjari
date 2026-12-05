import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const runtime = "nodejs";
export const alt =
  "राघवेन्द्र ब्रजवासी जी — भव्य संकीर्तन एवं भजन संध्या बुकिंग (All India)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/jpeg";

async function loadDevanagariFont(): Promise<ArrayBuffer | null> {
  try {
    const cssRes = await fetch(
      "https://fonts.googleapis.com/css2?family=Hind:wght@600;700&display=swap",
      {
        headers: {
          "User-Agent": "Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1)",
        },
      },
    );
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\((https:\/\/[^)]+\.ttf)\)/i);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1]);
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function SankirtanOpenGraphImage() {
  const fontData = await loadDevanagariFont();

  let photoDataUrl = "";
  try {
    const imgPath = path.join(
      process.cwd(),
      "public",
      "images",
      "sankirtan",
      "raghvendradi_05.jpg",
    );
    const buf = fs.readFileSync(imgPath);
    photoDataUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    photoDataUrl = "";
  }

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#140802",
          color: "#ffffff",
          fontFamily: fontData ? "Hind" : "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Right-side mirrored stage photograph */}
        {photoDataUrl && (
          <img
            src={photoDataUrl}
            alt=""
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "820px",
              height: "630px",
              objectFit: "cover",
              objectPosition: "50% 34%",
              transform: "scaleX(-1)",
            }}
          />
        )}

        {/* Silky smooth left-to-right gradient fade over photo seam */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "360px",
            width: "420px",
            height: "630px",
            background:
              "linear-gradient(90deg, #140802 0%, rgba(20,8,2,0.88) 40%, rgba(20,8,2,0.35) 75%, rgba(20,8,2,0) 100%)",
          }}
        />

        {/* Subtle Saffron Top Accent Line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "6px",
            background: "linear-gradient(90deg, #f97316, #fb923c, #f59e0b)",
          }}
        />

        {/* Left Content Column (stays cleanly inside dark zone) */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "570px",
            height: "100%",
            padding: "48px 44px 44px 52px",
          }}
        >
          {/* Top Brand + Service Badge */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: "999px",
                backgroundColor: "rgba(234, 88, 12, 0.25)",
                border: "1.5px solid rgba(251, 146, 60, 0.6)",
                color: "#fed7aa",
                fontSize: "19px",
                fontWeight: 700,
              }}
            >
              All India Booking • Hindi Bhajan Manjari
            </div>
          </div>

          {/* Main Headline */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div
              style={{
                fontSize: "48px",
                fontWeight: 700,
                lineHeight: 1.2,
                color: "#ffffff",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span>पावन संकीर्तन एवं</span>
              <span style={{ color: "#fb923c" }}>भव्य भजन संध्या</span>
            </div>

            <div
              style={{
                fontSize: "23px",
                fontWeight: 600,
                lineHeight: 1.4,
                color: "#e7e5e4",
              }}
            >
              राघवेन्द्र ब्रजवासी जी एवं मंडली
            </div>

            {/* Format Chips */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "4px",
              }}
            >
              {[
                "राधा नाम संकीर्तन",
                "भजन संध्या",
                "मांगलिक उत्सव",
                "सुंदरकांड पाठ",
              ].map((label) => (
                <div
                  key={label}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "999px",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "#ffedd5",
                    fontSize: "16px",
                    fontWeight: 600,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Footer Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "16px",
              borderTop: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 20px",
                borderRadius: "14px",
                backgroundColor: "#ea580c",
                color: "#ffffff",
                fontSize: "19px",
                fontWeight: 700,
              }}
            >
              30 सेकंड में तिथि जाँचें →
            </div>
            <div
              style={{
                fontSize: "17px",
                fontWeight: 700,
                color: "#fdba74",
              }}
            >
              hindibhajanmanjari.com
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fontData
        ? [
            {
              name: "Hind",
              data: fontData,
              style: "normal",
              weight: 700,
            },
          ]
        : undefined,
    },
  );

  const pngBuf = Buffer.from(await imageResponse.arrayBuffer());
  const jpegBuf = await sharp(pngBuf)
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpegBuf), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
