"use client";

import { useEffect } from "react";
import { appleTouch } from "@/lib/apple-touch";

/**
 * iPhones zoom the whole page in when a field set smaller than 16px gets
 * focus (the request form's are 15 and 13px, as designed), which pushes the
 * form off the screen. maximum-scale=1 stops that zoom; iOS still lets
 * people pinch to zoom, so it is only added there (Android would not).
 */
export function NoInputZoom() {
  useEffect(() => {
    if (!appleTouch()) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (meta && !/maximum-scale/.test(meta.content)) meta.content += ", maximum-scale=1";
  }, []);
  return null;
}
