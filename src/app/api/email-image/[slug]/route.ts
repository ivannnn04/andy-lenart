import sharp from "sharp";
import { getContent } from "@/lib/content/store";
import { emailPhotoSource } from "@/lib/email/garment";
import { siteUrl } from "@/lib/email/send";

/**
 * A garment's photo for the announcement email: JPEG (which every mail app
 * shows), cut to the design's 337 × 425 frame at twice the size for sharp
 * screens. Only the site's own garments, so it cannot be used to fetch
 * anything else.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/email-image/[slug]">) {
  const { slug } = await params;
  const { garments } = await getContent();
  const g = garments.find((x) => x.slug === slug);
  const src = g ? emailPhotoSource(g) : "";
  if (!src) return new Response("Not found", { status: 404 });

  const res = await fetch(new URL(src, siteUrl()), { cache: "no-store" });
  if (!res.ok) return new Response("Photo not found", { status: 502 });
  const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(674, 850, { fit: "cover" })
    .flatten({ background: "#ECECE8" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      // The link carries a version of the photo (see announcementGarment).
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
