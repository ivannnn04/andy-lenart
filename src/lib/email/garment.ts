import { createHash } from "node:crypto";
import type { Garment } from "@/lib/content/types";
import { plainText } from "@/lib/markup";

/** The photo an announcement shows: the home page card's, else the one beside the request form, else the first. */
export const emailPhotoSource = (g: Garment) =>
  g.cardImage?.src || g.gallery[g.requestPhoto]?.src || g.gallery.find((i) => i.src)?.src || "";

/** A garment's name as the emails and orders write it. */
export const garmentName = (g: Garment) => `No. ${g.no} — ${plainText(g.titleLines.join(" "))}`;

/**
 * What an announcement shows of a garment. The photo comes through
 * /api/email-image (a JPEG cut to the design's frame: mail apps do not all
 * show WebP or crop photos); `v` changes with the photo, so a new photo is
 * never hidden by an old copy.
 */
export function announcementGarment(g: Garment, site: string) {
  const src = emailPhotoSource(g);
  const v = createHash("sha1").update(src).digest("hex").slice(0, 10);
  return {
    garment: garmentName(g),
    link: `${site}/collection/${g.slug}`,
    photo: src ? `${site}/api/email-image/${g.slug}?v=${v}` : undefined,
  };
}
