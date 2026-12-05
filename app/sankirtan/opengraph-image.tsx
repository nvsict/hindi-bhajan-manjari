import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";
export const alt =
  "राघवेन्द्र ब्रजवासी जी — भव्य संकीर्तन एवं भजन संध्या बुकिंग (All India)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/jpeg";

export default function SankirtanOpenGraphImage() {
  const filePath = path.join(
    process.cwd(),
    "public",
    "images",
    "sankirtan",
    "og-sankirtan.jpg",
  );
  const bytes = fs.readFileSync(filePath);

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
