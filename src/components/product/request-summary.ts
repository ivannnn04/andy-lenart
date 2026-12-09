import type { Garment } from "@/lib/content/types";
import { plainText } from "@/lib/inline";

/**
 * What the request form shows of a garment: "ONE SIZE · £1,500 · 12 remaining".
 * With nothing left to count, the edition from the availability line
 * ("Limited edition · Available" → "LIMITED EDITION"), as in the design.
 */
export const requestSummary = (garment: Garment) =>
  [
    garment.size.toUpperCase(),
    garment.price,
    garment.remaining || plainText(garment.availability).split("·")[0].trim().toUpperCase(),
  ]
    .filter(Boolean)
    .join(" · ");

export const requestTitle = (garment: Garment) => plainText(garment.titleLines.join(" "));
